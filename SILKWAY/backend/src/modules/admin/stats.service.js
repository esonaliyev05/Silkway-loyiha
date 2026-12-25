import { CANCELLED, DELIVERED, LOW_STOCK_THRESHOLD, NEW_ORDER } from '../../lib/constants.js';
import { startOfMonth, startOfToday } from '../../lib/dates.js';
import prisma from '../../lib/prisma.js';
import { orderInclude } from '../orders/order.service.js';

const lowStockWhere = { stock: { lte: LOW_STOCK_THRESHOLD } };
/** Tushumga kiradigan buyurtmalar */
const countable = { status: { not: CANCELLED }, paymentStatus: { not: 'refunded' } };

const sumOf = async (field, where = {}) => {
  const { _sum } = await prisma.order.aggregate({ where: { AND: [countable, where] }, _sum: { [field]: true } });
  return Number(_sum[field] ?? 0);
};

export const getStats = async () => {
  const today = { createdAt: { gte: startOfToday() } };
  const month = { createdAt: { gte: startOfMonth() } };
  const [
    totalProducts, pendingSellers, lowStockCount, lowStock, totalOrders, newOrders, activeShipments,
    totalCustomers, activeCouriers, todayOrders, monthOrders,
    totalRevenue, todayRevenue, monthRevenue, advanceCollected, advanceDue, remainingDue, [monthProfit], recentOrders,
  ] = await Promise.all([
    prisma.product.count(),
    prisma.sellerProfile.count({ where: { status: 'pending' } }),
    prisma.product.count({ where: lowStockWhere }),
    prisma.product.findMany({
      where: lowStockWhere, select: { id: true, name: true, stock: true }, orderBy: [{ stock: 'asc' }, { id: 'asc' }], take: 10,
    }),
    prisma.order.count(),
    prisma.order.count({ where: { status: NEW_ORDER } }),
    prisma.order.count({ where: { status: { notIn: [NEW_ORDER, DELIVERED, CANCELLED] } } }),
    prisma.user.count({ where: { role: 'customer' } }),
    prisma.courier.count({ where: { isActive: true } }),
    prisma.order.count({ where: today }),
    prisma.order.count({ where: month }),
    sumOf('total'),
    sumOf('total', today),
    sumOf('total', month),
    sumOf('advancePayment', { paymentStatus: { in: ['advance_paid', 'paid'] } }),
    sumOf('advancePayment', { paymentStatus: 'pending_advance' }),
    sumOf('remainingBalance', { paymentStatus: { not: 'paid' } }),
    prisma.$queryRaw`
      SELECT coalesce(round(sum(i.price * i.quantity * i."profitPercent" / 100)), 0)::float8 AS profit
      FROM "OrderItem" i JOIN "Order" o ON o.id = i."orderId"
      WHERE o.status <> ${CANCELLED} AND o."paymentStatus" <> 'refunded' AND o."createdAt" >= ${startOfMonth().toISOString()}::timestamptz AT TIME ZONE 'UTC'`,
    prisma.order.findMany({ include: orderInclude, orderBy: { createdAt: 'desc' }, take: 5 }),
  ]);
  return {
    totalProducts,
    pendingSellers,
    lowStockCount,
    lowStock,
    totalOrders,
    newOrders,
    activeShipments,
    totalCustomers,
    activeCouriers,
    todayOrders,
    monthOrders,
    totalRevenue,
    todayRevenue,
    monthRevenue,
    advanceCollected,
    advanceDue,
    remainingDue,
    monthProfit: monthProfit.profit,
    recentOrders,
  };
};

export const hideFinance = ({ totalRevenue, todayRevenue, monthRevenue, advanceCollected, advanceDue, remainingDue, monthProfit, ...rest }) => rest;

/** Oxirgi N kun (Toshkent vaqti), buyurtmasiz kunlar 0 bilan. Bekor qilingan va puli qaytarilganlar kirmaydi */
export const getDailyStats = async (days) => {
  const start = new Date(startOfToday().getTime() - (days - 1) * 24 * 3600 * 1000);
  const rows = await prisma.$queryRaw`
    SELECT to_char("createdAt" + interval '5 hours', 'YYYY-MM-DD') AS date, count(*)::int AS orders, sum(total)::float8 AS revenue
    FROM "Order"
    WHERE status <> ${CANCELLED} AND "paymentStatus" <> 'refunded' AND "createdAt" >= ${start.toISOString()}::timestamptz AT TIME ZONE 'UTC'
    GROUP BY 1`;
  const byDate = new Map(rows.map((row) => [row.date, row]));
  return Array.from({ length: days }, (_, i) => {
    const date = new Date(start.getTime() + i * 24 * 3600 * 1000 + 5 * 3600 * 1000).toISOString().slice(0, 10);
    return byDate.get(date) ?? { date, orders: 0, revenue: 0 };
  });
};

const numbers = (row) =>
  Object.fromEntries(Object.entries(row).map(([k, v]) => [k, typeof v === 'string' ? v : Math.round(Number(v ?? 0))]));

/** Bekor qilingan va puli qaytarilgan buyurtmalar kirmaydi. Foyda taxminiy: buyurtma paytidagi foyda (sotuvchi tovarida komissiya) ulushi bo'yicha */
export const getFinance = async (from, to) => {
  const start = (from ?? new Date(0)).toISOString();
  const end = (to ?? new Date('9999-01-01')).toISOString();
  const [[summary], sources, months] = await Promise.all([
    prisma.$queryRaw`
      SELECT count(*) AS orders, sum(total) AS revenue, sum(subtotal) AS goods, sum("deliveryFee") AS delivery,
        sum("advancePayment") FILTER (WHERE "paymentStatus" IN ('advance_paid', 'paid')) AS "advanceCollected",
        sum("advancePayment") FILTER (WHERE "paymentStatus" = 'pending_advance') AS "advanceDue",
        sum("remainingBalance") FILTER (WHERE "paymentStatus" = 'paid') AS "remainingCollected",
        sum("remainingBalance") FILTER (WHERE "paymentStatus" <> 'paid') AS "remainingDue"
      FROM "Order"
      WHERE status <> ${CANCELLED} AND "paymentStatus" <> 'refunded'
        AND "createdAt" >= ${start}::timestamptz AT TIME ZONE 'UTC' AND "createdAt" < ${end}::timestamptz AT TIME ZONE 'UTC'`,
    prisma.$queryRaw`
      SELECT CASE WHEN i."sellerId" IS NULL THEN 'silkway' ELSE 'sellers' END AS source, count(DISTINCT o.id) AS orders, sum(i.quantity) AS items,
        sum(i.price * i.quantity) AS goods, sum(i.price * i.quantity * i."profitPercent" / 100) AS profit
      FROM "OrderItem" i JOIN "Order" o ON o.id = i."orderId"
      WHERE o.status <> ${CANCELLED} AND o."paymentStatus" <> 'refunded'
        AND o."createdAt" >= ${start}::timestamptz AT TIME ZONE 'UTC' AND o."createdAt" < ${end}::timestamptz AT TIME ZONE 'UTC'
      GROUP BY 1 ORDER BY 1`,
    prisma.$queryRaw`
      SELECT to_char("createdAt" + interval '5 hours', 'YYYY-MM') AS month, count(*) AS orders, sum(total) AS revenue,
        sum((SELECT sum(i.price * i.quantity * i."profitPercent" / 100) FROM "OrderItem" i WHERE i."orderId" = "Order".id)) AS profit
      FROM "Order"
      WHERE status <> ${CANCELLED} AND "paymentStatus" <> 'refunded'
        AND "createdAt" >= ${start}::timestamptz AT TIME ZONE 'UTC' AND "createdAt" < ${end}::timestamptz AT TIME ZONE 'UTC'
      GROUP BY 1 ORDER BY 1 DESC LIMIT 12`,
  ]);
  const bySource = sources.map(numbers);
  const profit = bySource.reduce((sum, s) => sum + s.profit, 0);
  return { summary: { ...numbers(summary), profit }, sources: bySource, months: months.map(numbers) };
};
