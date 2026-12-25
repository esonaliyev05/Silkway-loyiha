import {
  CANCELLED,
  NEW_ORDER,
} from '../../lib/constants.js';
import { badRequest, conflict, notFound } from '../../lib/errors.js';
import { emit } from '../../lib/events.js';
import prisma from '../../lib/prisma.js';
import { isVisible } from '../../lib/serializers.js';
import { loadCart, lockUser } from '../cart/cart.service.js';
import { getDelivery } from '../delivery/delivery.service.js';

export const orderInclude = { items: { include: { seller: true } }, courier: true, history: { orderBy: { createdAt: 'asc' } } };

/** Mahsulotlar bo'yicha yig'indi, ID tartibida (deadlock bo'lmasligi uchun) */
const stockChanges = (items) => {
  const totals = new Map();
  for (const item of items) {
    if (!item.productId) continue;
    totals.set(item.productId, (totals.get(item.productId) ?? 0) + item.quantity);
  }
  return [...totals].sort(([a], [b]) => a - b);
};

const STOCK_FIELDS = { id: true, name: true, stock: true };

/** changes: [{ id, name, stock, before }] */
export const recordMovements = (tx, changes, { reason, orderNumber, userId }) =>
  tx.stockMovement.createMany({
    data: changes.map(({ id, name, stock, before }) => ({
      productId: id, productName: name, delta: stock - before, stockAfter: stock, reason, orderNumber, userId,
    })),
  });

/** Qaytaradi: [{ id, name, stock, before }] */
const takeStock = async (tx, items, origin) => {
  const changes = [];
  for (const [id, quantity] of stockChanges(items)) {
    // stock >= quantity sharti bazada tekshiriladi: parallel buyurtmalar qoldiqni minusga tushirolmaydi
    const [updated] = await tx.product.updateManyAndReturn({
      where: { id, stock: { gte: quantity } },
      data: { stock: { decrement: quantity } },
      select: STOCK_FIELDS,
    });
    if (updated) {
      changes.push({ ...updated, before: updated.stock + quantity });
      continue;
    }
    const product = await tx.product.findUnique({ where: { id }, select: { name: true, stock: true } });
    throw conflict(`"${product?.name ?? id}" omborda yetarli emas (qoldiq: ${product?.stock ?? 0})`, 'OUT_OF_STOCK', {
      productId: id,
      name: product?.name ?? String(id),
      available: product?.stock ?? 0,
      requested: quantity,
    });
  }
  await recordMovements(tx, changes, { reason: 'order', ...origin });
  return changes;
};

const returnStock = async (tx, items, origin) => {
  const changes = [];
  for (const [id, quantity] of stockChanges(items)) {
    const [updated] = await tx.product.updateManyAndReturn({
      where: { id },
      data: { stock: { increment: quantity } },
      select: STOCK_FIELDS,
    });
    if (updated) changes.push({ ...updated, before: updated.stock - quantity });
  }
  await recordMovements(tx, changes, { reason: 'cancelled', ...origin });
  return changes;
};

/** Viloyat uchun alohida qoida bo'lmasa, umumiy tarif */
export const calculateTotals = (items, { deliveryType, region, paymentPlan }, { config, rules }) => {
  const subtotal = items.reduce((sum, i) => sum + Number(i.price) * i.quantity, 0);
  const rule = rules.find((r) => r.region === region);
  const freeFrom = Number(rule?.freeFrom ?? config.freeFrom);
  const deliveryFee = deliveryType === 'pickup' || subtotal >= freeFrom ? 0 : Number(rule?.fee ?? config.baseFee);
  const total = subtotal + deliveryFee;
  const advancePayment = paymentPlan === 'full' ? total : Math.round(total * 0.5);
  return { subtotal, deliveryFee, total, advancePayment, remainingBalance: total - advancePayment };
};

export const createOrder = async (userId, { expectedTotal, ...details }) => {
  const delivery = await getDelivery();
  const { order, stock } = await prisma.$transaction(async (tx) => {
    // Tugma ikki marta bosilsa, ikkinchi so'rov kutadi va bo'sh savatni ko'radi
    await lockUser(tx, userId);
    const cart = await loadCart(tx, userId);
    if (!cart.length) throw badRequest('Savat bo‘sh', 'EMPTY_CART');

    const gone = cart.find(({ product }) => !isVisible(product));
    if (gone) {
      const { id, name } = gone.product;
      throw conflict(`"${name}" endi sotuvda yo‘q`, 'OUT_OF_STOCK', { productId: id, name, available: 0, requested: gone.quantity });
    }

    const items = cart.map(({ product, productId, quantity, color, variant }) => ({
      productId,
      name: product.name,
      price: product.price,
      quantity,
      color,
      variant,
      sellerId: product.sellerId,
      profitPercent: product.sellerId ? delivery.config.sellerCommissionPercent : delivery.config.profitMarginPercent,
      image: product.images[0] ?? null,
      translations: Object.fromEntries(
        Object.entries(product.translations).flatMap(([lang, { name }]) => (name ? [[lang, { name }]] : [])),
      ),
    }));
    const totals = calculateTotals(items, details, delivery);
    if (expectedTotal !== undefined && expectedTotal !== totals.total) {
      throw conflict('Narx yoki tarif o‘zgardi. Yangi summani tekshirib, qayta tasdiqlang', 'PRICE_CHANGED', totals);
    }
    const [{ number }] = await tx.$queryRaw`SELECT nextval('order_number_seq')::int AS number`;
    const orderNumber = `SW-${number}`;
    const stock = await takeStock(tx, items, { orderNumber, userId });

    const order = await tx.order.create({
      data: {
        ...details,
        ...totals,
        orderNumber,
        userId,
        items: { create: items },
        history: { create: { status: NEW_ORDER, note: 'Buyurtma qabul qilindi' } },
      },
      include: orderInclude,
    });
    await tx.cartItem.deleteMany({ where: { userId } });
    return { order, stock };
  }, { timeout: 15000 });

  emit('order.created', order);
  if (stock.length) emit('stock.changed', stock);
  return order;
};

/**
 * expectedStatus: eskirgan Telegram tugmasi yangi holatni bosib ketmasligi uchun.
 * source: 'admin' | 'telegram:<chat>'; actorId: amalni bajargan xodim
 */
export const updateOrderStatus = async (
  idOrNumber,
  { status, trackingCode, paymentStatus, courierId, note, expectedStatus },
  { source = 'admin', actorId = null } = {},
) => {
  const { order, stock, statusChanged } = await prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM "Order" WHERE id = ${idOrNumber} OR "orderNumber" = ${idOrNumber} FOR UPDATE`;
    const order = await tx.order.findFirst({
      where: { OR: [{ id: idOrNumber }, { orderNumber: idOrNumber }] },
      include: { items: true, courier: true },
    });
    if (!order) throw notFound('Buyurtma topilmadi');

    if (expectedStatus !== undefined && order.status !== expectedStatus) {
      throw conflict(`Holat allaqachon o‘zgargan: ${order.status}`, 'STATUS_CHANGED', { status: order.status });
    }

    let stock = [];
    const origin = { orderNumber: order.orderNumber, userId: actorId };
    const statusChanged = status !== undefined && status !== order.status;
    if (statusChanged) {
      if (status === CANCELLED) stock = await returnStock(tx, order.items.filter((i) => i.stockTaken), origin);
      else if (order.status === CANCELLED) stock = await takeStock(tx, order.items, origin);
      if (status === CANCELLED || order.status === CANCELLED) {
        await tx.orderItem.updateMany({ where: { orderId: order.id }, data: { stockTaken: status !== CANCELLED } });
      }
    }
    const nextCode = trackingCode === undefined ? order.trackingCode : trackingCode || null;
    const codeChanged = nextCode !== order.trackingCode;
    if (nextCode && codeChanged) {
      const taken = await tx.order.findFirst({ where: { OR: [{ trackingCode: nextCode }, { orderNumber: nextCode }] } });
      if (taken) throw conflict('Bu treking kodi boshqa buyurtmada ishlatilgan', 'TRACKING_TAKEN');
    }

    const notes = [note, codeChanged && nextCode && `Treking kodi: ${nextCode}`];
    if (courierId && courierId !== order.courierId) {
      const courier = await tx.courier.findUnique({ where: { id: courierId } });
      if (!courier?.isActive) throw badRequest('Kuryer topilmadi yoki faol emas', 'INVALID_COURIER');
      notes.push(`Kuryer: ${courier.name}`);
    }
    const historyNote = notes.filter(Boolean).join('. ') || null;

    const updated = await tx.order.update({
      where: { id: order.id },
      data: {
        ...(statusChanged && { status }),
        // To'liq oldindan to'langan buyurtmada "avans olindi" degani hammasi to'landi degani
        ...(paymentStatus && { paymentStatus: order.paymentPlan === 'full' && paymentStatus === 'advance_paid' ? 'paid' : paymentStatus }),
        ...(courierId !== undefined && { courierId }),
        trackingCode: nextCode,
        ...((statusChanged || codeChanged || historyNote) && {
          history: {
            create: {
              status: statusChanged ? status : order.status,
              note: historyNote,
            },
          },
        }),
      },
      include: orderInclude,
    });
    return { order: updated, stock, statusChanged };
  });

  emit('order.updated', { order, source, statusChanged });
  if (stock.length) emit('stock.changed', stock);
  return order;
};
