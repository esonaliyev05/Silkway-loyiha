import { MAX_ITEM_QUANTITY } from '../../lib/constants.js';
import { badRequest, conflict, notFound } from '../../lib/errors.js';
import prisma from '../../lib/prisma.js';
import { productInclude, serializeCartItem, visibleWhere } from '../../lib/serializers.js';

/** Bitta foydalanuvchining savat/buyurtma amallarini navbatga qo'yadi */
export const lockUser = (tx, userId) => tx.$queryRaw`SELECT id FROM "User" WHERE id = ${userId} FOR UPDATE`;

export const loadCart = (tx, userId) =>
  tx.cartItem.findMany({ where: { userId }, include: { product: { include: productInclude } }, orderBy: [{ createdAt: 'asc' }, { id: 'asc' }] });

export const getCart = async (userId, langs) => ({
  items: (await loadCart(prisma, userId)).map((item) => serializeCartItem(item, langs)),
});

const pickOption = (value, options, label) => {
  if (!options.length) return 'Standart';
  if (!value) return options[0];
  if (!options.includes(value)) throw badRequest(`${label} mavjud emas: ${value}`, 'INVALID_OPTION');
  return value;
};

/** Shu qator uchun maksimal son: ombor qoldig'i mahsulotning barcha rang/variantlariga umumiy */
const maxForRow = async (tx, userId, product, rowId) => {
  const { _sum } = await tx.cartItem.aggregate({
    where: { userId, productId: product.id, ...(rowId && { id: { not: rowId } }) },
    _sum: { quantity: true },
  });
  return Math.min(MAX_ITEM_QUANTITY, Math.max(0, product.stock - (_sum.quantity ?? 0)));
};

export const addToCart = async (userId, { productId, quantity, color, variant }, langs) => {
  const clamped = await prisma.$transaction(async (tx) => {
    await lockUser(tx, userId);
    const product = await tx.product.findFirst({ where: { id: productId, ...visibleWhere } });
    if (!product) throw notFound('Mahsulot topilmadi');
    const options = {
      color: pickOption(color, product.colors.map((c) => c.name), 'Rang'),
      variant: pickOption(variant, product.variants, 'Variant'),
    };
    const key = { userId, productId, ...options };
    const existing = await tx.cartItem.findUnique({ where: { userId_productId_color_variant: key } });
    const max = await maxForRow(tx, userId, product, existing?.id);
    const current = existing?.quantity ?? 0;
    if (max <= current) {
      if (product.stock <= 0) {
        throw conflict('Mahsulot omborda qolmagan', 'OUT_OF_STOCK', { maxStock: 0 });
      }
      throw conflict('Mavjud miqdordan ortiq qo‘shib bo‘lmaydi', 'MAX_STOCK', { maxStock: max });
    }
    const next = Math.min(current + quantity, max);
    await tx.cartItem.upsert({
      where: { userId_productId_color_variant: key },
      update: { quantity: next },
      create: { ...key, quantity: next },
    });
    return next < current + quantity ? max : null;
  });
  return { ...(await getCart(userId, langs)), clamped: clamped !== null, maxStock: clamped };
};

export const setQuantity = async (userId, id, quantity, langs) => {
  await prisma.$transaction(async (tx) => {
    await lockUser(tx, userId);
    const item = await tx.cartItem.findFirst({ where: { id, userId }, include: { product: true } });
    if (!item) throw notFound('Savatda bunday tovar yo‘q');
    const max = await maxForRow(tx, userId, item.product, item.id);
    // Kamaytirishga doim ruxsat: qoldiq tushib ketgan bo'lsa ham savatni tuzatish mumkin
    if (quantity > max && quantity > item.quantity) {
      throw conflict('Mavjud miqdordan ortiq qo‘shib bo‘lmaydi', 'MAX_STOCK', { maxStock: max });
    }
    await tx.cartItem.update({ where: { id }, data: { quantity } });
  });
  return getCart(userId, langs);
};
