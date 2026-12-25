import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { z } from 'zod';
import { CANCELLED, REGIONS } from '../../lib/constants.js';
import { conflict, notFound } from '../../lib/errors.js';
import { emit } from '../../lib/events.js';
import { formatPhone } from '../../lib/phone.js';
import prisma from '../../lib/prisma.js';
import { stringId } from '../../lib/route.js';
import { serializeBossDelivery, serializeSeller } from '../../lib/serializers.js';
import { HASH_ROUNDS, newPassword, phoneSchema } from '../auth/auth.routes.js';
import { getDelivery, updateDelivery } from '../delivery/delivery.service.js';
import { assertShopName, shopFields } from '../seller/seller.routes.js';
import { staffRouter } from './activity.js';

const router = Router();
const admin = staffRouter(router);

// ---------- Omborlar ----------
const warehouseFields = {
  name: z.string().trim().min(2, 'Ombor nomini kiriting').max(100),
  city: z.enum(REGIONS, 'Viloyatni tanlang'),
  address: z.string().trim().max(300).optional(),
  isActive: z.boolean().optional(),
};
const assertWarehouseName = async (name, exceptId) => {
  const existing = await prisma.warehouse.findFirst({ where: { name: { equals: name, mode: 'insensitive' } } });
  if (existing && existing.id !== exceptId) throw conflict('Bunday ombor bor', 'WAREHOUSE_EXISTS');
};

admin('get', '/warehouses', 'Omborlar, mahsulotlar soni va jami qoldiq', {}, async () => {
  const [warehouses, totals] = await Promise.all([
    prisma.warehouse.findMany({ orderBy: [{ isActive: 'desc' }, { createdAt: 'asc' }] }),
    prisma.product.groupBy({ by: ['warehouseId'], _count: true, _sum: { stock: true } }),
  ]);
  return {
    items: warehouses.map((w) => {
      const total = totals.find((t) => t.warehouseId === w.id);
      return { ...w, productsCount: total?._count ?? 0, totalStock: total?._sum.stock ?? 0 };
    }),
  };
});

admin('post', '/warehouses', 'Ombor qo‘shish', {
  status: 201, body: z.object(warehouseFields), activity: ({ valid }) => `Ombor qo‘shdi: ${valid.body.name}`,
}, async ({ valid: { body } }) => {
  await assertWarehouseName(body.name);
  return { warehouse: await prisma.warehouse.create({ data: body }) };
});

admin('put', '/warehouses/:id', 'Omborni tahrirlash, yoqish yoki o‘chirish', {
  params: stringId, body: z.object(warehouseFields).partial(),
  activity: (req, { warehouse }) => `Omborni yangiladi: ${warehouse.name}${warehouse.isActive ? '' : ' (nofaol)'}`,
}, async ({ valid: { params, body } }) => {
  if (body.name) await assertWarehouseName(body.name, params.id);
  return { warehouse: await prisma.warehouse.update({ where: { id: params.id }, data: body }) };
});

// ---------- Sotuvchilar: ko'rish hammaga, boshqarish bossga ----------
const serializeAdminSeller = (s) => ({ ...serializeSeller(s), name: s.user.name, phone: formatPhone(s.user.phone) });
const withUser = { user: true };

admin('get', '/sellers', 'Sotuvchilar va arizalar', {}, async () => {
  const [sellers, products, sales] = await Promise.all([
    prisma.sellerProfile.findMany({ include: withUser, orderBy: [{ status: 'asc' }, { createdAt: 'desc' }] }),
    prisma.product.groupBy({ by: ['sellerId'], where: { sellerId: { not: null } }, _count: true }),
    prisma.$queryRaw`
      SELECT i."sellerId" AS id, count(DISTINCT o.id)::int AS orders, sum(i.price * i.quantity)::float8 AS revenue
      FROM "OrderItem" i JOIN "Order" o ON o.id = i."orderId"
      WHERE i."sellerId" IS NOT NULL AND o.status <> ${CANCELLED} AND o."paymentStatus" <> 'refunded' GROUP BY 1`,
  ]);
  return {
    items: sellers.map((s) => {
      const sale = sales.find((row) => row.id === s.userId);
      return {
        ...serializeAdminSeller(s),
        productsCount: products.find((p) => p.sellerId === s.userId)?._count ?? 0,
        ordersCount: sale?.orders ?? 0,
        revenue: sale?.revenue ?? 0,
      };
    }),
  };
});

admin('post', '/sellers', 'Tayyor sotuvchi hisobi ochish', {
  auth: 'boss', status: 201,
  body: z.object({ name: z.string().trim().min(2, 'Ismni kiriting').max(100), phone: phoneSchema, password: newPassword, ...shopFields }),
  activity: ({ valid }) => `Sotuvchi qo‘shdi: ${valid.body.shopName}`,
}, async ({ valid: { body: { password, shopName, description, ...data } } }) => {
  if (await prisma.user.findUnique({ where: { phone: data.phone } })) throw conflict('Bu telefon raqami boshqa hisobda band', 'PHONE_TAKEN');
  await assertShopName(shopName);
  const user = await prisma.user.create({
    data: {
      ...data, role: 'seller', passwordHash: await bcrypt.hash(password, HASH_ROUNDS),
      sellerProfile: { create: { shopName, description, status: 'approved' } },
    },
  });
  return { seller: serializeAdminSeller(await prisma.sellerProfile.findUnique({ where: { userId: user.id }, include: withUser })) };
});

admin('put', '/sellers/:id', 'Arizani tasdiqlash/rad etish, bloklash, do‘kon nomi. Bloklangan do‘kon mahsulotlari saytdan yashiriladi', {
  auth: 'boss', params: stringId,
  body: z.object({
    status: z.enum(['approved', 'rejected', 'blocked']),
    note: z.string().trim().max(500).nullable().transform((v) => v || null),
    shopName: shopFields.shopName,
  }).partial(),
  activity: ({ valid: { body } }, { seller }) => `Sotuvchini yangiladi: ${seller.shopName}${body.status ? ` (${body.status})` : ''}`,
}, async ({ valid: { params, body } }) => {
  const existing = await prisma.sellerProfile.findUnique({ where: { userId: params.id } });
  if (!existing) throw notFound('Sotuvchi topilmadi');
  // Ishlab turgan do'kon "rad etilmaydi", faqat bloklanadi: rad etilgan ariza qayta yuborilishi mumkin
  if (body.status === 'rejected' && existing.status !== 'pending') throw conflict('Faqat kutilayotgan ariza rad etiladi', 'NOT_PENDING');
  if (body.status === 'blocked' && existing.status !== 'approved') throw conflict('Faqat faol do‘kon bloklanadi', 'NOT_APPROVED');
  if (body.shopName) await assertShopName(body.shopName, params.id);
  const seller = await prisma.$transaction(async (tx) => {
    if (body.status === 'approved') await tx.user.update({ where: { id: params.id }, data: { role: 'seller' } });
    return tx.sellerProfile.update({ where: { userId: params.id }, data: body, include: withUser });
  });
  emit('seller.updated', seller);
  return { seller: serializeAdminSeller(seller) };
});

// ---------- Yetkazish tariflari (boss) ----------
const amount = z.number().int().min(0).max(1e12);
const percent = z.number().min(0).max(100);

admin('get', '/delivery', 'Yetkazish tariflari va foyda ulushlari', { auth: 'boss' }, async () => ({
  ...serializeBossDelivery(await getDelivery()), regions: REGIONS,
}));

admin('put', '/delivery', 'Tariflar. rules yuborilsa, viloyatlar ro‘yxati to‘liq almashadi. Foizlar faqat yangi buyurtmalarga ta’sir qiladi', {
  auth: 'boss', activity: () => 'Yetkazish tariflari va foizlarni yangiladi',
  body: z.object({
    baseFee: amount,
    freeFrom: amount,
    profitMarginPercent: percent.describe('Silkway mahsulotlari narxidagi foyda ulushi'),
    sellerCommissionPercent: percent.describe('Sotuvchi mahsulotidan komissiya'),
    rules: z
      .array(z.object({ region: z.enum(REGIONS), fee: amount, freeFrom: amount.nullable().default(null) }))
      .refine((rules) => new Set(rules.map((r) => r.region)).size === rules.length, 'Viloyat takrorlangan'),
  }).partial(),
}, async ({ valid: { body } }) => ({ ...serializeBossDelivery(await updateDelivery(body)), regions: REGIONS }));

export default router;
