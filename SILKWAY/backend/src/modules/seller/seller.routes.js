import { Router } from 'express';
import { z } from 'zod';
import { CANCELLED, LOW_STOCK_THRESHOLD } from '../../lib/constants.js';
import { conflict } from '../../lib/errors.js';
import { emit } from '../../lib/events.js';
import prisma from '../../lib/prisma.js';
import { intId, page, paginated, route } from '../../lib/route.js';
import { serializeAdminProduct, serializeSeller, serializeSellerOrder } from '../../lib/serializers.js';
import { orderInclude } from '../orders/order.service.js';
import { findProducts, productQuery } from '../products/product.routes.js';
import {
  changeStock, createProduct, createProductBody, deleteProduct, stockBody, updateProduct, updateProductBody,
} from '../products/product.service.js';

const router = Router();
const BASE = '/api/seller';
const seller = (method, path, summary, spec, handler) =>
  route(router, BASE, { method, path, summary, auth: 'seller', tag: 'Seller', ...spec }, handler);
const actor = ({ user }) => ({ userId: user.id, sellerId: user.id });

export const shopFields = {
  shopName: z.string().trim().min(2, 'Do‘kon nomini kiriting').max(100),
  description: z.string().trim().max(1000).default(''),
};
export const assertShopName = async (shopName, exceptId) => {
  const existing = await prisma.sellerProfile.findFirst({ where: { shopName: { equals: shopName, mode: 'insensitive' } } });
  if (existing && existing.userId !== exceptId) throw conflict('Bu do‘kon nomi band', 'SHOP_TAKEN');
};

seller('get', '/me', 'Do‘kon profili va ariza holati (ariza berilmagan bo‘lsa null)', { auth: 'user' }, async ({ user }) => {
  const profile = await prisma.sellerProfile.findUnique({ where: { userId: user.id } });
  return { seller: profile && serializeSeller(profile) };
});

seller('post', '/apply', 'Sotuvchi bo‘lish uchun ariza (rad etilgan bo‘lsa qayta yuborish mumkin)', {
  auth: 'user', status: 201, body: z.object(shopFields),
}, async ({ user, valid: { body } }) => {
  if (user.role !== 'customer') throw conflict('Bu hisob sotuvchi arizasi bera olmaydi', 'NOT_CUSTOMER');
  const existing = await prisma.sellerProfile.findUnique({ where: { userId: user.id } });
  if (existing && existing.status !== 'rejected') throw conflict('Arizangiz allaqachon yuborilgan', 'ALREADY_APPLIED');
  await assertShopName(body.shopName, user.id);
  const profile = await prisma.sellerProfile.upsert({
    where: { userId: user.id },
    update: { ...body, status: 'pending', note: null },
    create: { ...body, userId: user.id },
  });
  emit('seller.applied', profile);
  return { seller: serializeSeller(profile) };
});

seller('get', '/dashboard', 'Sotuvchi ko‘rsatkichlari (bekor qilingan va qaytarilganlarsiz)', {}, async ({ user }) => {
  const mine = { sellerId: user.id };
  const [products, lowStock, [sales]] = await Promise.all([
    prisma.product.count({ where: mine }),
    prisma.product.findMany({
      where: { ...mine, stock: { lte: LOW_STOCK_THRESHOLD } }, select: { id: true, name: true, stock: true }, orderBy: { stock: 'asc' }, take: 10,
    }),
    prisma.$queryRaw`
      SELECT count(DISTINCT o.id) AS orders, coalesce(sum(i.quantity), 0) AS sold, coalesce(sum(i.price * i.quantity), 0) AS revenue,
        coalesce(sum(round(i.price * i.quantity * i."profitPercent" / 100)), 0) AS commission
      FROM "OrderItem" i JOIN "Order" o ON o.id = i."orderId"
      WHERE i."sellerId" = ${user.id} AND o.status <> ${CANCELLED} AND o."paymentStatus" <> 'refunded'`,
  ]);
  const revenue = Number(sales.revenue);
  const commission = Number(sales.commission);
  return { products, lowStock, orders: Number(sales.orders), sold: Number(sales.sold), revenue, commission, payout: revenue - commission };
});

seller('get', '/products', 'O‘z mahsulotlari', { query: productQuery }, ({ user, valid }) =>
  findProducts(valid.query, { sellerId: user.id, includeInactive: true, serialize: serializeAdminProduct }));

seller('post', '/products', 'Mahsulot qo‘shish', { status: 201, body: createProductBody }, async (req) => ({
  product: serializeAdminProduct(await createProduct(req.valid.body, actor(req))),
}));

seller('put', '/products/:id', 'O‘z mahsulotini tahrirlash', { params: intId, body: updateProductBody }, async (req) => ({
  product: serializeAdminProduct(await updateProduct(req.valid.params.id, req.valid.body, actor(req))),
}));

seller('patch', '/products/:id/stock', 'Qoldiq: aniq son (stock) yoki farq (delta)', { params: intId, body: stockBody }, async (req) => ({
  product: serializeAdminProduct(await changeStock(req.valid.params.id, req.valid.body, actor(req))),
}));

seller('delete', '/products/:id', 'O‘z mahsulotini o‘chirish', { params: intId }, (req) => deleteProduct(req.valid.params.id, actor(req)));

seller('get', '/orders', 'O‘z mahsulotlari bor buyurtmalar (xaridor aloqasisiz)', { query: z.object(page) }, async ({ user, langs, valid: { query } }) => {
  const where = { items: { some: { sellerId: user.id } } };
  const [orders, total] = await prisma.$transaction([
    prisma.order.findMany({
      where, include: orderInclude, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], skip: (query.page - 1) * query.limit, take: query.limit,
    }),
    prisma.order.count({ where }),
  ]);
  return paginated(orders.map((o) => serializeSellerOrder(o, user.id, langs)), total, query);
});

export default router;
