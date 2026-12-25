import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { isStaff, REGIONS } from '../../lib/constants.js';
import { env } from '../../lib/env.js';
import { ApiError, notFound } from '../../lib/errors.js';
import prisma from '../../lib/prisma.js';
import { route } from '../../lib/route.js';
import { serializeOrder, serializePublicTracking } from '../../lib/serializers.js';
import { phoneSchema } from '../auth/auth.routes.js';
import { createOrder, orderInclude } from './order.service.js';

const router = Router();
const BASE = '/api/orders';
const tag = 'Orders';
const text = (max) => z.string().trim().max(max).nullish().transform((v) => v || null);

route(router, BASE, {
  method: 'post', path: '/', auth: 'user', tag, status: 201,
  summary: 'Savatdan buyurtma yaratish (summa, avans va qoldiq serverda hisoblanadi)',
  body: z.object({
    recipient: z.string().trim().min(2, 'Qabul qiluvchi ismini kiriting').max(100),
    phone: phoneSchema,
    telegram: text(60),
    deliveryType: z.enum(['courier', 'pickup']),
    region: z.enum(REGIONS, 'Viloyatni tanlang'),
    city: z.string().trim().max(100).default(''),
    address: z.string().trim().min(3, 'Manzilni kiriting').max(300),
    notes: text(1000),
    paymentMethod: z.enum(['payme', 'click', 'uzum', 'cash']),
    paymentPlan: z.enum(['half', 'full']).default('half').describe('half: 50% avans, full: to‘liq oldindan'),
    expectedTotal: z.number().min(0).optional().describe('Mijoz ko‘rgan summa; serverniki boshqacha bo‘lsa 409 PRICE_CHANGED'),
  }),
}, async ({ user, langs, valid }) => ({ order: serializeOrder(await createOrder(user.id, valid.body), langs) }));

route(router, BASE, {
  method: 'get', path: '/my', auth: 'user', tag, summary: 'Mening buyurtmalarim',
}, async ({ user, langs }) => {
  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    include: orderInclude,
    orderBy: { createdAt: 'desc' },
  });
  return { items: orders.map((o) => serializeOrder(o, langs)) };
});

// Raqamlar ketma-ket: ularni terib, begona buyurtmalarni ko'rib chiqishni qiyinlashtiradi
const trackLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: env.TRACK_RATE_LIMIT,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: (req, res, next) =>
    next(new ApiError(429, 'RATE_LIMITED', "Urinishlar soni oshib ketdi. 15 daqiqadan so'ng qayta urining")),
});

route(router, BASE, {
  method: 'get', path: '/track/:code', auth: 'optional', tag, middlewares: [trackLimiter],
  summary: 'Kuzatuv: buyurtma raqami yoki treking kodi. Egasi va admindan boshqalarga shaxsiy ma’lumotsiz',
  params: z.object({ code: z.string().trim().min(1).max(60) }),
}, async ({ user, langs, valid }) => {
  const code = { equals: valid.params.code.replace(/[\\%_]/g, '\\$&'), mode: 'insensitive' };
  const order = await prisma.order.findFirst({
    where: { OR: [{ orderNumber: code }, { trackingCode: code }] },
    include: orderInclude,
  });
  if (!order) throw notFound('Buyurtma topilmadi');
  const full = user && (isStaff(user) || user.id === order.userId);
  return { order: full ? serializeOrder(order, langs) : serializePublicTracking(order) };
});

export default router;
