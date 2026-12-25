import { execFileSync } from 'node:child_process';
import http from 'node:http';

const url = process.env.TEST_DATABASE_URL ?? 'postgresql://silkway:silkway@localhost:5433/silkway_test?schema=public';
// Testlar bazani tozalaydi: ishchi bazaga tasodifan tegib ketmasin
if (!new URL(url).pathname.endsWith('_test')) throw new Error("TEST_DATABASE_URL nomi _test bilan tugashi shart");

// Telegram Bot API'ning lokal nusxasi: chaqiruvlar yoziladi, updates esa getUpdates orqali beriladi
export const telegram = { calls: [], updates: [], offset: 0 };
const telegramServer = http.createServer(async (req, res) => {
  let raw = '';
  for await (const chunk of req) raw += chunk;
  const method = req.url.split('/').pop();
  const body = raw ? JSON.parse(raw) : {};
  let result = true;
  if (method === 'getMe') result = { id: 1, is_bot: true, first_name: 'Silkway', username: 'silkway_test_bot' };
  else if (method === 'getUpdates') {
    if (!telegram.updates.length) await new Promise((resolve) => setTimeout(resolve, 30));
    result = telegram.updates.splice(0);
  } else {
    telegram.calls.push({ method, ...body });
    if (method === 'sendMessage') result = { message_id: telegram.calls.length, date: 1, chat: { id: Number(body.chat_id), type: 'private' }, text: body.text };
  }
  res.setHeader('content-type', 'application/json');
  res.end(JSON.stringify({ ok: true, result }));
});
await new Promise((resolve) => telegramServer.listen(0, '127.0.0.1', resolve));

Object.assign(process.env, {
  TELEGRAM_BOT_TOKEN: '1:test',
  TELEGRAM_ADMIN_CHAT_ID: '777',
  TELEGRAM_API_ROOT: `http://127.0.0.1:${telegramServer.address().port}`,
  NODE_ENV: 'test',
  DATABASE_URL: url,
  JWT_SECRET: 'test-secret-test-secret-test-secret-123',
  AUTH_RATE_LIMIT: '1000',
  REGISTER_RATE_LIMIT: '1000',
  TRACK_RATE_LIMIT: '1000',
});

export const { env } = await import('../src/lib/env.js');
// Test fayli src/ dan to'g'ridan-to'g'ri import qilsa, .env dagi ishchi baza yuklanib qoladi
if (env.DATABASE_URL !== url) throw new Error("Testlarda src/ modullarini helpers.js orqali oling: baza test bazasi emas");

const run = (...args) => execFileSync(process.execPath, args, { env: process.env, stdio: ['ignore', 'ignore', 'inherit'] });
run('node_modules/prisma/build/index.js', 'migrate', 'deploy');

export const { startTelegram } = await import('../src/modules/telegram/bot.js');
export const { default: prisma } = await import('../src/lib/prisma.js');
await prisma.$executeRawUnsafe(
  'TRUNCATE "User","Address","Category","Product","CartItem","WishlistItem","DeliveryConfig","DeliveryRule","Warehouse","SellerProfile","Review","Order","OrderItem","OrderStatusHistory","Language","Courier","StockMovement","StaffActivity","Setting" RESTART IDENTITY CASCADE',
);
run('prisma/seed.js');

const { default: app } = await import('../src/app.js');
const { attachSocket } = await import('../src/realtime/socket.js');
const server = http.createServer(app);
const io = attachSocket(server);
server.listen(0, '127.0.0.1');
await new Promise((resolve) => server.once('listening', resolve));
export const base = `http://127.0.0.1:${server.address().port}`;

export const api = async (method, path, { token, body, lang } = {}) => {
  const response = await fetch(`${base}/api${path}`, {
    method,
    headers: {
      ...(body !== undefined && { 'content-type': 'application/json' }),
      ...(lang && { 'accept-language': lang }),
      ...(token && { authorization: `Bearer ${token}` }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: response.status, body: await response.json() };
};

let counter = 1000000;
export const newCustomer = async () => {
  const phone = `+99893${(counter += 1)}`;
  const { body } = await api('POST', '/auth/register', { body: { name: 'Test Mijoz', phone, password: 'secret1' } });
  return { ...body, phone };
};

export const checkout = {
  recipient: 'Ali Valiyev', phone: '901112233', deliveryType: 'courier', region: 'Toshkent shahri',
  city: 'Yunusobod', address: 'Amir Temur 45', paymentMethod: 'payme',
};

export const close = async () => {
  await io.close();
  telegramServer.close();
  telegramServer.closeAllConnections();
  server.closeAllConnections();
  await prisma.$disconnect();
};
