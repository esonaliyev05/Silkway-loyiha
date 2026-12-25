import { Router } from 'express';
import { z } from 'zod';
import { CANCELLED, CUSTOMER_TIERS, ORDER_STATUSES } from '../../lib/constants.js';
import { badRequest, conflict, notFound } from '../../lib/errors.js';
import { BASE_LANGUAGE, LANGUAGE_CODE } from '../../lib/i18n.js';
import { formatPhone } from '../../lib/phone.js';
import { dateRange, dayEnd, dayStart } from '../../lib/dates.js';
import prisma from '../../lib/prisma.js';
import { intId, page, paginated, stringId } from '../../lib/route.js';
import { serializeAdminProduct, serializeStaffOrder } from '../../lib/serializers.js';
import { languageOrder } from '../languages/language.routes.js';
import { orderInclude, updateOrderStatus } from '../orders/order.service.js';
import { listCategories } from '../products/category.routes.js';
import { findProducts, like, productQuery } from '../products/product.routes.js';
import {
  changeStock, cleanTranslations, createProduct, createProductBody, deleteProduct, stockBody, translationsOf, updateProduct, updateProductBody,
} from '../products/product.service.js';
import { staffRouter } from './activity.js';
import { getDailyStats, getStats, hideFinance } from './stats.service.js';

const router = Router();
const admin = staffRouter(router);

// ---------- Dashboard ----------
admin('get', '/dashboard', 'Umumiy ko‘rsatkichlar (moliyaviy summalar faqat bossga)', {}, async ({ user }) => {
  const { recentOrders, ...stats } = await getStats();
  return {
    ...(user.role === 'boss' ? stats : hideFinance(stats)),
    recentOrders: recentOrders.map(serializeStaffOrder),
  };
});

admin('get', '/stats', 'Kunlik buyurtmalar va tushum, grafik uchun (tushum faqat bossga)', {
  query: z.object({ days: z.coerce.number().int().min(7).max(90).default(30) }),
}, async ({ user, valid: { query } }) => {
  const items = await getDailyStats(query.days);
  return { items: user.role === 'boss' ? items : items.map(({ date, orders }) => ({ date, orders })) };
});

// ---------- Languages & translations ----------
const languageFields = {
  name: z.string().trim().min(2, 'Til nomini kiriting').max(60),
  flag: z.string().trim().min(1).max(16).optional(),
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().min(0).max(1000).optional(),
};
const languageCode = z.string().trim().toLowerCase().regex(LANGUAGE_CODE, 'Til kodi 2-3 ta lotin harfi bo‘lishi kerak (masalan: tr)');

admin('get', '/languages', 'Barcha tillar (nofaollari bilan)', {}, async () => ({
  baseLanguage: BASE_LANGUAGE,
  items: await prisma.language.findMany({ orderBy: languageOrder }),
}));

admin('post', '/languages', 'Til qo‘shish', {
  auth: 'boss', status: 201, body: z.object({ code: languageCode, ...languageFields }),
  activity: ({ valid }) => `Til qo‘shdi: ${valid.body.name}`,
}, async ({ valid: { body } }) => {
  if (await prisma.language.findUnique({ where: { code: body.code } })) throw conflict('Bu til allaqachon qo‘shilgan', 'LANGUAGE_EXISTS');
  const { _max } = await prisma.language.aggregate({ _max: { sortOrder: true } });
  return { language: await prisma.language.create({ data: { sortOrder: (_max.sortOrder ?? 0) + 1, ...body } }) };
});

admin('put', '/languages/:code', 'Tilni tahrirlash, yoqish yoki o‘chirish', {
  auth: 'boss', params: z.object({ code: languageCode }), body: z.object(languageFields).partial(),
  activity: ({ valid }) => `Tilni o‘zgartirdi: ${valid.params.code}`,
}, async ({ valid: { params, body } }) => {
  if (params.code === BASE_LANGUAGE && body.isActive === false) throw badRequest('Asosiy tilni o‘chirib bo‘lmaydi', 'BASE_LANGUAGE');
  return { language: await prisma.language.update({ where: { code: params.code }, data: body }) };
});

// ---------- Products ----------
const actor = ({ user }) => ({ userId: user.id });

admin('get', '/products', 'Barcha mahsulotlar (nofaol toifalar bilan)', { query: productQuery }, ({ valid }) =>
  findProducts(valid.query, { includeInactive: true, serialize: serializeAdminProduct }));

admin('post', '/products', 'Mahsulot qo‘shish', {
  status: 201, body: createProductBody, activity: ({ valid }) => `Mahsulot qo‘shdi: ${valid.body.name}`,
}, async (req) => ({ product: serializeAdminProduct(await createProduct(req.valid.body, actor(req))) }));

admin('put', '/products/:id', 'Mahsulotni tahrirlash (faqat yuborilgan maydonlar o‘zgaradi)', {
  params: intId, body: updateProductBody,
  activity: (req, { product }) => `Mahsulotni tahrirladi: ${product.name}`,
}, async (req) => ({ product: serializeAdminProduct(await updateProduct(req.valid.params.id, req.valid.body, actor(req))) }));

admin('delete', '/products/:id', 'Mahsulotni o‘chirish (buyurtmalar tarixi saqlanadi)', {
  params: intId, activity: (req, { name }) => `Mahsulotni o‘chirdi: ${name}`,
}, (req) => deleteProduct(req.valid.params.id, actor(req)));

admin('patch', '/products/:id/stock', 'Ombor qoldig‘i: aniq son (stock) yoki farq (delta)', {
  params: intId, body: stockBody,
  activity: (req, { product }) => `Qoldiqni o‘zgartirdi: ${product.name} — ${product.stock} dona`,
}, async (req) => ({ product: serializeAdminProduct(await changeStock(req.valid.params.id, req.valid.body, actor(req))) }));

// ---------- Categories ----------
const categoryFields = {
  name: z.string().trim().min(2, 'Toifa nomini kiriting').max(100),
  slug: z.string().trim().min(1).max(100).optional(),
  active: z.boolean().optional(),
  icon: z.string().trim().min(1).max(40).optional(),
  translations: translationsOf({ name: z.string().trim().max(100) }).optional(),
};
const assertSlug = async (slug, exceptId) => {
  const existing = await prisma.category.findFirst({ where: { slug: { equals: slug, mode: 'insensitive' } } });
  if (existing && existing.id !== exceptId) throw conflict('Bunday toifa allaqachon mavjud', 'CATEGORY_EXISTS');
};

admin('get', '/categories', 'Barcha toifalar (nofaollari bilan)', {}, () => listCategories());

admin('post', '/categories', 'Toifa qo‘shish', {
  status: 201, body: z.object(categoryFields), activity: ({ valid }) => `Toifa qo‘shdi: ${valid.body.name}`,
}, async ({ valid: { body } }) => {
  const slug = body.slug ?? body.name;
  await assertSlug(slug);
  if (body.translations) body.translations = await cleanTranslations(body.translations);
  return { category: await prisma.category.create({ data: { ...body, slug } }) };
});

admin('put', '/categories/:id', 'Toifani tahrirlash', {
  params: stringId, body: z.object(categoryFields).partial(),
  activity: (req, { category }) => `Toifani tahrirladi: ${category.name}`,
}, async ({ valid: { params, body } }) => {
  if (body.slug) await assertSlug(body.slug, params.id);
  if (body.translations) body.translations = await cleanTranslations(body.translations);
  return { category: await prisma.category.update({ where: { id: params.id }, data: body }) };
});

admin('delete', '/categories/:id', 'Toifani o‘chirish (faqat bo‘sh bo‘lsa)', {
  params: stringId, activity: (req, { name }) => `Toifani o‘chirdi: ${name}`,
}, async ({ valid: { params } }) => {
  const count = await prisma.product.count({ where: { categoryId: params.id } });
  if (count) throw conflict(`Toifada ${count} ta mahsulot bor. Avval ularni o‘chiring yoki boshqa toifaga o‘tkazing`, 'CATEGORY_NOT_EMPTY');
  const { name } = await prisma.category.delete({ where: { id: params.id } });
  return { success: true, name };
});

// ---------- Orders ----------
const orderMatches = (search) => {
  const match = like(search);
  const digits = search.replace(/\D/g, '');
  return [
    { orderNumber: match }, { trackingCode: match }, { recipient: match },
    // "+998 90 123" kabi yozilganda ham topiladi; qisqa son buyurtma raqami deb qaraladi
    ...(digits.length >= 4 ? [{ phone: { contains: digits } }] : []),
  ];
};

admin('get', '/orders', 'Barcha buyurtmalar', {
  query: z.object({
    ...page,
    status: z.enum(ORDER_STATUSES).optional(),
    courierId: z.string().max(64).optional(),
    search: z.string().trim().max(100).optional().describe('Raqam, treking kodi, qabul qiluvchi yoki telefon'),
    ...dateRange,
  }),
}, async ({ valid: { query } }) => {
  const where = {
    ...(query.status && { status: query.status }),
    ...(query.courierId && { courierId: query.courierId }),
    ...(query.search && { OR: orderMatches(query.search) }),
    createdAt: { gte: dayStart(query.from), lt: dayEnd(query.to) },
  };
  const [orders, total] = await prisma.$transaction([
    prisma.order.findMany({
      where,
      include: orderInclude,
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    }),
    prisma.order.count({ where }),
  ]);
  return paginated(orders.map(serializeStaffOrder), total, query);
});

admin('patch', '/orders/:id/status', 'Holat, treking kodi, to‘lov holati (bekor qilinsa ombor qoldig‘i qaytadi)', {
  params: stringId,
  body: z
    .object({
      status: z.enum(ORDER_STATUSES).optional(),
      trackingCode: z.string().trim().max(60).nullable().optional(),
      paymentStatus: z.enum(['pending_advance', 'advance_paid', 'paid', 'refunded']).optional(),
      courierId: z.string().min(1).max(64).nullable().optional(),
      note: z.string().trim().max(500).optional(),
    })
    .refine((b) => Object.values(b).some((v) => v !== undefined), 'O‘zgartirish uchun maydon yuboring'),
  activity: ({ valid: { body } }, { order }) =>
    `${order.orderNumber}: ${[
      body.status,
      body.trackingCode && `treking ${body.trackingCode}`,
      body.paymentStatus && `to‘lov ${body.paymentStatus}`,
      body.courierId !== undefined && `kuryer ${order.courier?.name ?? 'olib tashlandi'}`,
      body.note,
    ].filter(Boolean).join(', ') || 'yangilandi'}`,
}, async ({ user, valid }) => ({
  order: serializeStaffOrder(await updateOrderStatus(valid.params.id, valid.body, { actorId: user.id })),
}));

// ---------- Customers ----------
admin('get', '/customers', 'Mijozlar: buyurtmalar soni va jami summa (bekor qilinganlarsiz)', {
  query: z.object(page),
}, async ({ valid: { query } }) => {
  const where = { role: 'customer' };
  const [users, total] = await prisma.$transaction([
    prisma.user.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      skip: (query.page - 1) * query.limit,
      take: query.limit,
    }),
    prisma.user.count({ where }),
  ]);
  const stats = await prisma.order.groupBy({
    by: ['userId'],
    where: { userId: { in: users.map((u) => u.id) }, status: { not: CANCELLED } },
    _count: true,
    _sum: { total: true },
  });
  const byUser = new Map(stats.map((s) => [s.userId, s]));
  return paginated(
    users.map((u) => ({
      id: u.id,
      name: u.name,
      phone: formatPhone(u.phone),
      city: u.city,
      tier: u.tier,
      email: u.email,
      adminNote: u.adminNote,
      createdAt: u.createdAt,
      ordersCount: byUser.get(u.id)?._count ?? 0,
      totalSpent: Number(byUser.get(u.id)?._sum.total ?? 0),
    })),
    total,
    query,
  );
});

admin('put', '/customers/:id', 'Mijoz darajasi va ichki izoh', {
  params: stringId,
  body: z.object({
    tier: z.enum(CUSTOMER_TIERS).optional(),
    adminNote: z.string().trim().max(2000).nullable().transform((v) => v || null).optional(),
  }),
  activity: (req, { customer }) => `Mijozni yangiladi: ${customer.name}`,
}, async ({ valid: { params, body } }) => {
  if (!(await prisma.user.findFirst({ where: { id: params.id, role: 'customer' } }))) throw notFound('Mijoz topilmadi');
  const { id, name, tier, adminNote } = await prisma.user.update({ where: { id: params.id }, data: body });
  return { customer: { id, name, tier, adminNote } };
});

export default router;
