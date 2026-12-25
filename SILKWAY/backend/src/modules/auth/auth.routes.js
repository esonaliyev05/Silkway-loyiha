import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { env } from '../../lib/env.js';
import { ApiError, badRequest, conflict, notFound } from '../../lib/errors.js';
import { emit } from '../../lib/events.js';
import { normalizePhone } from '../../lib/phone.js';
import prisma from '../../lib/prisma.js';
import { route, stringId } from '../../lib/route.js';
import { serializeAddress, serializeUser } from '../../lib/serializers.js';
import { signToken } from '../../middlewares/auth.js';

const router = Router();
const BASE = '/api/auth';
const tag = 'Auth';
export const HASH_ROUNDS = 10;
const withAddresses = { addresses: { orderBy: { createdAt: 'asc' } } };

export const phoneSchema = z.string().max(30).transform((value, ctx) => {
  const phone = normalizePhone(value);
  if (!phone) {
    ctx.addIssue({ code: 'custom', message: "Telefon raqami noto'g'ri" });
    return z.NEVER;
  }
  return phone;
});
// bcrypt 72 baytdan keyingisini hisobga olmaydi
export const newPassword = z
  .string()
  .min(6, "Parol kamida 6 belgidan iborat bo'lishi kerak")
  .refine((p) => Buffer.byteLength(p) <= 72, 'Parol juda uzun');
const optionalText = (max) => z.string().trim().max(max).nullish().transform((v) => (v === undefined ? undefined : v || null));
const email = z
  .union([z.literal(''), z.email("Email noto'g'ri").max(200)])
  .nullish()
  .transform((v) => (v === undefined ? undefined : v || null));

const limiter = (options) => rateLimit({
  windowMs: 15 * 60 * 1000,
  ...options,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: (req, res, next) =>
    next(new ApiError(429, 'RATE_LIMITED', "Urinishlar soni oshib ketdi. 15 daqiqadan so'ng qayta urining")),
});
const authLimiter = limiter({ limit: env.AUTH_RATE_LIMIT, skipSuccessfulRequests: true });
// Muvaffaqiyatlilari ham sanaladi: ko'plab soxta hisob ochishning oldini oladi
const registerLimiter = limiter({ limit: env.REGISTER_RATE_LIMIT });

route(router, BASE, {
  method: 'post', path: '/register', tag, summary: "Ro'yxatdan o'tish", status: 201, middlewares: [registerLimiter],
  body: z.object({
    name: z.string({ error: 'Ismni kiriting' }).trim().min(2, 'Ismni kiriting').max(100),
    phone: phoneSchema,
    password: newPassword,
    email,
    city: optionalText(100),
    address: optionalText(300),
  }),
}, async ({ valid: { body } }) => {
  const { password, ...data } = body;
  if (await prisma.user.findUnique({ where: { phone: data.phone } })) {
    throw conflict("Bu telefon raqami allaqachon ro'yxatdan o'tgan", 'PHONE_TAKEN');
  }
  const user = await prisma.user.create({
    data: { ...data, passwordHash: await bcrypt.hash(password, HASH_ROUNDS) },
    include: withAddresses,
  });
  return { token: signToken(user), user: serializeUser(user) };
});

// Mavjud bo'lmagan raqamda ham bcrypt ishlaydi: javob vaqti raqam borligini oshkor qilmaydi
const DUMMY_HASH = bcrypt.hashSync('silkway-dummy-password', HASH_ROUNDS);

route(router, BASE, {
  method: 'post', path: '/login', tag, summary: 'Tizimga kirish', middlewares: [authLimiter],
  body: z.object({ phone: phoneSchema, password: z.string().min(1, 'Parolni kiriting').max(200) }),
}, async ({ valid: { body } }) => {
  const user = await prisma.user.findUnique({ where: { phone: body.phone }, include: withAddresses });
  const matches = await bcrypt.compare(body.password, user?.passwordHash ?? DUMMY_HASH);
  if (!user || !matches) {
    throw new ApiError(401, 'INVALID_CREDENTIALS', "Telefon raqami yoki parol noto'g'ri");
  }
  if (!user.isActive) throw new ApiError(403, 'ACCOUNT_DISABLED', 'Hisobingiz o‘chirilgan. Rahbaringizga murojaat qiling');
  return { token: signToken(user), user: serializeUser(user) };
});

const currentUser = async (id) =>
  serializeUser(await prisma.user.findUniqueOrThrow({ where: { id }, include: withAddresses }));

route(router, BASE, {
  method: 'get', path: '/me', auth: 'user', tag, summary: 'Joriy foydalanuvchi va manzillari',
}, async ({ user }) => ({ user: await currentUser(user.id) }));

route(router, BASE, {
  method: 'put', path: '/profile', auth: 'user', tag, summary: 'Profilni yangilash',
  body: z.object({
    name: z.string().trim().min(2, 'Ismni kiriting').max(100).optional(),
    phone: phoneSchema.optional(),
    email,
    city: optionalText(100),
    address: optionalText(300),
    avatar: z
      .string()
      .max(400_000, 'Rasm juda katta')
      .regex(/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/, "Rasm formati noto'g'ri")
      .nullish(),
    notificationPrefs: z
      .object({ orderStatus: z.boolean(), telegramBot: z.boolean(), promoOffers: z.boolean(), emailDigest: z.boolean() })
      .optional(),
  }),
}, async ({ user, valid: { body } }) => {
  if (body.phone && body.phone !== user.phone && (await prisma.user.findUnique({ where: { phone: body.phone } }))) {
    throw conflict('Bu telefon raqami band', 'PHONE_TAKEN');
  }
  await prisma.user.update({ where: { id: user.id }, data: body });
  return { user: await currentUser(user.id) };
});

route(router, BASE, {
  method: 'put', path: '/password', auth: 'user', tag, middlewares: [authLimiter],
  summary: "Parolni almashtirish (boshqa sessiyalar bekor bo'ladi, yangi token qaytadi)",
  body: z.object({ currentPassword: z.string().min(1, 'Hozirgi parolni kiriting').max(200), newPassword }),
}, async ({ user, valid: { body } }) => {
  if (!(await bcrypt.compare(body.currentPassword, user.passwordHash))) {
    throw badRequest("Hozirgi parol noto'g'ri", 'WRONG_PASSWORD');
  }
  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await bcrypt.hash(body.newPassword, HASH_ROUNDS), tokenVersion: { increment: 1 } },
  });
  emit('user.sessionsRevoked', user.id);
  return { token: signToken(updated) };
});

const listAddresses = async (userId) => ({
  addresses: (await prisma.address.findMany({ where: { userId }, orderBy: { createdAt: 'asc' } })).map(serializeAddress),
});

route(router, BASE, {
  method: 'post', path: '/addresses', auth: 'user', tag, summary: "Manzil qo'shish", status: 201,
  body: z.object({
    title: z.string().trim().max(60).default('').transform((v) => v || 'Yangi manzil'),
    city: z.string().trim().min(1, 'Shaharni kiriting').max(100),
    address: z.string().trim().min(3, 'Manzilni kiriting').max(300),
  }),
}, async ({ user, valid: { body } }) => {
  const count = await prisma.address.count({ where: { userId: user.id } });
  if (count >= 20) throw badRequest("Ko'pi bilan 20 ta manzil saqlash mumkin");
  await prisma.address.create({ data: { ...body, userId: user.id, isDefault: count === 0 } });
  return listAddresses(user.id);
});

route(router, BASE, {
  method: 'patch', path: '/addresses/:id/default', auth: 'user', tag, summary: 'Asosiy manzilni belgilash', params: stringId,
}, async ({ user, valid: { params } }) => {
  await prisma.$transaction(async (tx) => {
    await tx.address.updateMany({ where: { userId: user.id }, data: { isDefault: false } });
    const { count } = await tx.address.updateMany({ where: { id: params.id, userId: user.id }, data: { isDefault: true } });
    if (!count) throw notFound('Manzil topilmadi');
  });
  return listAddresses(user.id);
});

route(router, BASE, {
  method: 'delete', path: '/addresses/:id', auth: 'user', tag, summary: "Manzilni o'chirish", params: stringId,
}, async ({ user, valid: { params } }) => {
  await prisma.$transaction(async (tx) => {
    const address = await tx.address.findFirst({ where: { id: params.id, userId: user.id } });
    if (!address) throw notFound('Manzil topilmadi');
    await tx.address.delete({ where: { id: address.id } });
    if (!address.isDefault) return;
    const next = await tx.address.findFirst({ where: { userId: user.id }, orderBy: { createdAt: 'asc' } });
    if (next) await tx.address.update({ where: { id: next.id }, data: { isDefault: true } });
  });
  return listAddresses(user.id);
});

export default router;
