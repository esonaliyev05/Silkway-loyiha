import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { z } from 'zod';
import { CANCELLED, DELIVERED, VEHICLES } from '../../lib/constants.js';
import { dateRange, dayEnd, dayStart } from '../../lib/dates.js';
import { badRequest, conflict, notFound } from '../../lib/errors.js';
import { emit } from '../../lib/events.js';
import { formatPhone } from '../../lib/phone.js';
import prisma from '../../lib/prisma.js';
import { page, paginated, stringId } from '../../lib/route.js';
import { serializeCourier } from '../../lib/serializers.js';
import { HASH_ROUNDS, newPassword, phoneSchema } from '../auth/auth.routes.js';
import { botStatus, sendTestMessage } from '../telegram/bot.js';
import { getTelegramSettings, updateTelegramSettings } from '../telegram/settings.js';
import { staffRouter } from './activity.js';
import { getFinance } from './stats.service.js';

const router = Router();
const admin = staffRouter(router);
const paging = ({ page: current, limit }) => ({ skip: (current - 1) * limit, take: limit });

// ---------- Kuryerlar ----------
const courierFields = {
  name: z.string().trim().min(2, 'Kuryer ismini kiriting').max(100),
  phone: phoneSchema,
  vehicle: z.enum(VEHICLES),
  isActive: z.boolean().optional(),
};
const assertCourierPhone = async (phone, exceptId) => {
  const existing = await prisma.courier.findUnique({ where: { phone } });
  if (existing && existing.id !== exceptId) throw conflict('Bu raqam boshqa kuryerda bor', 'PHONE_TAKEN');
};

admin('get', '/couriers', 'Kuryerlar va ularning faol yetkazmalari', {}, async () => {
  const couriers = await prisma.courier.findMany({
    orderBy: [{ isActive: 'desc' }, { createdAt: 'asc' }],
    include: {
      orders: {
        where: { status: { notIn: [DELIVERED, CANCELLED] } },
        select: { orderNumber: true, status: true, region: true, city: true, address: true },
        orderBy: { createdAt: 'asc' },
      },
      _count: { select: { orders: { where: { status: DELIVERED } } } },
    },
  });
  return {
    items: couriers.map(({ orders, _count, ...courier }) => ({
      ...serializeCourier(courier),
      activeDeliveries: orders,
      deliveredCount: _count.orders,
    })),
  };
});

admin('post', '/couriers', 'Kuryer qo‘shish', {
  status: 201, body: z.object(courierFields), activity: ({ valid }) => `Kuryer qo‘shdi: ${valid.body.name}`,
}, async ({ valid: { body } }) => {
  await assertCourierPhone(body.phone);
  return { courier: serializeCourier(await prisma.courier.create({ data: body })) };
});

admin('put', '/couriers/:id', 'Kuryerni tahrirlash, yoqish yoki o‘chirish', {
  params: stringId, body: z.object(courierFields).partial(),
  activity: (req, { courier }) => `Kuryerni yangiladi: ${courier.name}${courier.isActive ? '' : ' (nofaol)'}`,
}, async ({ valid: { params, body } }) => {
  if (body.phone) await assertCourierPhone(body.phone, params.id);
  return { courier: serializeCourier(await prisma.courier.update({ where: { id: params.id }, data: body })) };
});

// ---------- Ombor harakati ----------
admin('get', '/stock-movements', 'Ombor harakati tarixi', {
  query: z.object({ ...page, productId: z.coerce.number().int().positive().max(2147483647).optional() }),
}, async ({ valid: { query } }) => {
  const where = query.productId ? { productId: query.productId } : {};
  const [items, total] = await prisma.$transaction([
    prisma.stockMovement.findMany({
      where, include: { user: { select: { name: true, role: true } } }, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], ...paging(query),
    }),
    prisma.stockMovement.count({ where }),
  ]);
  return paginated(items.map(({ user, userId, ...m }) => ({ ...m, userName: user?.name ?? null })), total, query);
});

// ---------- Moliya (boss) ----------
admin('get', '/finance', 'Tushum, avans, qoldiq to‘lov va taxminiy foyda', {
  auth: 'boss', query: z.object(dateRange),
}, ({ valid: { query } }) => getFinance(dayStart(query.from), dayEnd(query.to)));

// ---------- Menejerlar (boss) ----------
const serializeManager = ({ id, name, phone, isActive, createdAt }) => ({ id, name, phone: formatPhone(phone), isActive, createdAt });
const assertUserPhone = async (phone, exceptId) => {
  const existing = await prisma.user.findUnique({ where: { phone } });
  if (existing && existing.id !== exceptId) throw conflict('Bu telefon raqami boshqa hisobda band', 'PHONE_TAKEN');
};
const managerFields = { name: z.string().trim().min(2, 'Ismni kiriting').max(100), phone: phoneSchema, password: newPassword };

admin('get', '/managers', 'Menejerlar va oxirgi faolligi', { auth: 'boss' }, async () => {
  const managers = await prisma.user.findMany({
    where: { role: 'manager' },
    orderBy: [{ isActive: 'desc' }, { createdAt: 'asc' }],
    include: { activities: { orderBy: { createdAt: 'desc' }, take: 1 }, _count: { select: { activities: true } } },
  });
  return {
    items: managers.map((m) => ({
      ...serializeManager(m),
      actionsCount: m._count.activities,
      lastActionAt: m.activities[0]?.createdAt ?? null,
    })),
  };
});

admin('post', '/managers', 'Menejer hisobi ochish', {
  auth: 'boss', status: 201, body: z.object(managerFields), activity: ({ valid }) => `Menejer qo‘shdi: ${valid.body.name}`,
}, async ({ valid: { body: { password, ...data } } }) => {
  await assertUserPhone(data.phone);
  const manager = await prisma.user.create({
    data: { ...data, role: 'manager', passwordHash: await bcrypt.hash(password, HASH_ROUNDS) },
  });
  return { manager: serializeManager(manager) };
});

admin('put', '/managers/:id', 'Menejerni tahrirlash. Parol yoki faollik o‘zgarsa, sessiyalari darhol tugaydi', {
  auth: 'boss', params: stringId, body: z.object({ ...managerFields, isActive: z.boolean() }).partial(),
  activity: ({ valid: { body } }, { manager }) =>
    `Menejerni yangiladi: ${manager.name}${body.password ? ' (yangi parol)' : ''}${manager.isActive ? '' : ' (nofaol)'}`,
}, async ({ valid: { params, body: { password, ...data } } }) => {
  const existing = await prisma.user.findFirst({ where: { id: params.id, role: 'manager' } });
  if (!existing) throw notFound('Menejer topilmadi');
  if (data.phone) await assertUserPhone(data.phone, params.id);
  const revoke = Boolean(password) || (data.isActive !== undefined && data.isActive !== existing.isActive);
  const manager = await prisma.user.update({
    where: { id: params.id },
    data: {
      ...data,
      ...(password && { passwordHash: await bcrypt.hash(password, HASH_ROUNDS) }),
      ...(revoke && { tokenVersion: { increment: 1 } }),
    },
  });
  if (revoke) emit('user.sessionsRevoked', manager.id);
  return { manager: serializeManager(manager) };
});

admin('get', '/activity', 'Xodimlar amallari tarixi', {
  auth: 'boss', query: z.object({ ...page, userId: z.string().max(64).optional() }),
}, async ({ valid: { query } }) => {
  const where = query.userId ? { userId: query.userId } : {};
  const [items, total] = await prisma.$transaction([
    prisma.staffActivity.findMany({
      where, include: { user: { select: { name: true, role: true } } }, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], ...paging(query),
    }),
    prisma.staffActivity.count({ where }),
  ]);
  return paginated(
    items.map(({ id, action, createdAt, user }) => ({ id, action, createdAt, userName: user.name, role: user.role })), total, query,
  );
});

// ---------- Telegram (boss) ----------
const telegramState = async () => ({ status: { ...botStatus }, settings: await getTelegramSettings() });

admin('get', '/telegram', 'Bot holati va bildirishnoma sozlamalari (token faqat .env da)', { auth: 'boss' }, telegramState);

admin('put', '/telegram', 'Qaysi bildirishnomalar yuborilishi', {
  auth: 'boss', body: z.object({ newOrders: z.boolean(), statusChanges: z.boolean(), lowStock: z.boolean() }).partial(),
  activity: () => 'Telegram sozlamalarini o‘zgartirdi',
}, async ({ valid: { body } }) => {
  await updateTelegramSettings(body);
  return telegramState();
});

admin('post', '/telegram/test', 'Admin chatlariga sinov xabari yuborish', { auth: 'boss' }, async () => {
  const result = await sendTestMessage();
  if (!result) throw badRequest('Bot o‘chiq: TELEGRAM_BOT_TOKEN .env da berilmagan', 'TELEGRAM_OFF');
  if (!result.total) throw badRequest('TELEGRAM_ADMIN_CHAT_ID .env da berilmagan', 'TELEGRAM_NO_CHAT');
  if (!result.sent) throw badRequest('Telegram xabarni qabul qilmadi. Token va chat ID ni tekshiring', 'TELEGRAM_FAILED');
  return result;
});

export default router;
