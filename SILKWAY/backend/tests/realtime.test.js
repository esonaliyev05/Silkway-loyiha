import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { io as connect } from 'socket.io-client';
import { api, base, checkout, close, env, newCustomer, prisma, startTelegram, telegram } from './helpers.js';

let admin;
let stopBot;
const sockets = [];
before(async () => {
  admin = (await api('POST', '/auth/login', { body: { phone: '900000000', password: 'admin123' } })).body.token;
  stopBot = startTelegram();
});
after(async () => {
  sockets.forEach((s) => s.close());
  await stopBot();
  await close();
});

const until = async (find, what) => {
  for (let i = 0; i < 150; i += 1) {
    const value = await find();
    if (value) return value;
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
  throw new Error(`Kutilgan narsa kelmadi: ${what}`);
};
const listen = async (token) => {
  const socket = connect(base, { auth: { token }, transports: ['websocket'], forceNew: true });
  sockets.push(socket);
  const events = [];
  socket.onAny((name, data) => events.push({ name, data }));
  await new Promise((resolve, reject) => { socket.once('connect', resolve); socket.once('connect_error', reject); });
  return { socket, events, wait: (name) => until(() => events.find((e) => e.name === name)?.data, name) };
};
const order = async (token, productId = 6, quantity = 1) => {
  await api('POST', '/cart', { token, body: { productId, quantity } });
  const { status, body } = await api('POST', '/orders', { token, body: checkout });
  assert.equal(status, 201);
  return body.order;
};
const press = (data, chat = 777) => telegram.updates.push({
  update_id: (telegram.offset += 1),
  callback_query: {
    id: String(telegram.offset), chat_instance: '1', data,
    from: { id: chat, is_bot: false, first_name: 'A' },
    message: { message_id: 5, date: 1, chat: { id: chat, type: 'private' }, text: 'x' },
  },
});
const say = (text, chat = 777) => telegram.updates.push({
  update_id: (telegram.offset += 1),
  message: {
    message_id: 9, date: 1, text, chat: { id: chat, type: 'private' }, from: { id: chat, is_bot: false, first_name: 'A' },
    entities: [{ type: 'bot_command', offset: 0, length: text.length }],
  },
});
const called = (method, pattern) =>
  until(() => telegram.calls.find((c) => c.method === method && pattern.test(c.text ?? '')), `${method} ${pattern}`);
const buttons = (call) => call.reply_markup.inline_keyboard.flat();

test('websocket: buyurtma, holat, qoldiq faqat tegishli odamlarga', async () => {
  await prisma.product.update({ where: { id: 6 }, data: { stock: 15 } });
  const customer = await newCustomer();
  const [boss, owner, stranger, watcher] = await Promise.all([
    listen(admin), listen(customer.token), listen((await newCustomer()).token), listen(),
  ]);
  const created = await order(customer.token);
  assert.equal((await boss.wait('order:created')).orderNumber, created.orderNumber);
  assert.deepEqual(await stranger.wait('product:stockUpdated'), { id: 6, stock: 14 });

  watcher.socket.emit('track:subscribe', created.orderNumber);
  await new Promise((resolve) => setTimeout(resolve, 50));
  await api('PATCH', `/admin/orders/${created.id}/status`, { token: admin, body: { status: 'Confirmed', trackingCode: 'UZ777' } });
  const expected = { orderNumber: created.orderNumber, status: 'Confirmed', trackingCode: 'UZ777' };
  for (const c of [boss, owner, watcher]) assert.deepEqual(await c.wait('order:statusUpdated'), expected);

  for (const c of [stranger, owner, watcher]) assert.ok(!c.events.some((e) => e.name === 'order:created'));
  await new Promise((resolve) => setTimeout(resolve, 50));
  assert.ok(!stranger.events.some((e) => e.name === 'order:statusUpdated'));
});

test('websocket: parol almashsa eski ulanish uziladi, yaroqsiz token mehmon bo‘ladi', async () => {
  const customer = await newCustomer();
  const { socket } = await listen(customer.token);
  await api('PUT', '/auth/password', { token: customer.token, body: { currentPassword: 'secret1', newPassword: 'newpass1' } });
  await until(() => !socket.connected, 'uzilish');
  await listen('yaroqsiz.token');
});

test('telegram: yangi buyurtma, tugma bazani, tarixni va saytni yangilaydi', async () => {
  const customer = await newCustomer();
  const owner = await listen(customer.token);
  const created = await order(customer.token);
  const alert = await called('sendMessage', new RegExp(`Yangi buyurtma ${created.orderNumber}`));
  assert.equal(alert.chat_id, '777');
  assert.match(alert.text, /Ali Valiyev[\s\S]*\+998 90 111 22 33/);
  const confirm = buttons(alert)[0].callback_data;

  // Begona chat tugmani bossa hech narsa o'zgarmaydi
  press(confirm, 666);
  await called('answerCallbackQuery', /Ruxsat/);
  assert.equal((await prisma.order.findUnique({ where: { id: created.id } })).status, 'New Order');

  press(confirm);
  assert.equal((await owner.wait('order:statusUpdated')).status, 'Confirmed');
  await called('editMessageText', new RegExp(`${created.orderNumber}[\\s\\S]*Tasdiqlangan`));
  const history = await prisma.orderStatusHistory.findMany({ where: { orderId: created.id } });
  assert.deepEqual(history.map((h) => h.status), ['New Order', 'Confirmed']);

  // Eskirgan tugma yangi holatni bosib ketmaydi
  press(confirm);
  await called('answerCallbackQuery', /allaqachon/);
  assert.equal(await prisma.orderStatusHistory.count({ where: { orderId: created.id } }), 2);
});

test('telegram: bekor qilish tasdiq so‘raydi va qoldiqni qaytaradi', async () => {
  const { token } = await newCustomer();
  const { stock } = await prisma.product.findUnique({ where: { id: 6 } });
  const created = await order(token);
  telegram.calls.length = 0;
  press(`x:${created.orderNumber}`);
  const ask = await called('editMessageText', new RegExp(created.orderNumber));
  assert.equal((await prisma.order.findUnique({ where: { id: created.id } })).status, 'New Order');
  press(buttons(ask)[0].callback_data);
  await called('editMessageText', /Bekor qilindi/);
  assert.equal((await prisma.product.findUnique({ where: { id: 6 } })).stock, stock);
});

test('telegram: kam qoldiq ogohlantirishi, /stats, /orders, begonaga /start', async () => {
  await api('PATCH', '/admin/products/6/stock', { token: admin, body: { stock: 6 } });
  telegram.calls.length = 0;
  await api('PATCH', '/admin/products/6/stock', { token: admin, body: { delta: -1 } });
  await called('sendMessage', /kam qoldi[\s\S]*5 dona/);
  // Chegaradan pastda har bir o'zgarishda qayta yozilmaydi
  await api('PATCH', '/admin/products/6/stock', { token: admin, body: { delta: -1 } });
  say('/stats');
  await called('sendMessage', /Bugun[\s\S]*Tushum/);
  assert.equal(telegram.calls.filter((c) => /kam qoldi/.test(c.text ?? '')).length, 1);
  say('/orders');
  await called('sendMessage', /So‘nggi buyurtmalar/);
  telegram.calls.length = 0;
  say('/stats', 666);
  say('/start', 666);
  await called('sendMessage', /Chat ID: 666/);
  assert.equal(telegram.calls.length, 1, 'begonaga /stats javob bermaydi');
});

test('telegram: boss bildirishnomani o‘chirsa, xabar kelmaydi; sinov xabari', async () => {
  await api('PUT', '/admin/telegram', { token: admin, body: { newOrders: false } });
  await api('PATCH', '/admin/products/6/stock', { token: admin, body: { stock: 9 } });
  telegram.calls.length = 0;
  await order((await newCustomer()).token);
  assert.deepEqual((await api('POST', '/admin/telegram/test', { token: admin })).body, { sent: 1, total: 1 });
  await called('sendMessage', /sinov xabari/);
  assert.equal(telegram.calls.filter((c) => /Yangi buyurtma/.test(c.text ?? '')).length, 0);
  await api('PUT', '/admin/telegram', { token: admin, body: { newOrders: true } });
});

test('telegram: token bo‘lmasa backend botsiz ishlaydi', () => {
  const { TELEGRAM_BOT_TOKEN } = env;
  env.TELEGRAM_BOT_TOKEN = '';
  assert.equal(startTelegram(), null);
  env.TELEGRAM_BOT_TOKEN = TELEGRAM_BOT_TOKEN;
});

test('tillar: tarjima, zaxira, qidiruv, admin boshqaruvi', async () => {
  const name = async (path, lang) => (await api('GET', path, { lang })).body.product.name;
  assert.match(await name('/products/6?lang=ru'), /Портативная/);
  assert.match(await name('/products/6', 'zh-CN,zh;q=0.9'), /便携/);
  assert.match(await name('/products/6?lang=en', 'ru'), /Portable/);
  const uz = await name('/products/6');
  assert.match(uz, /Portativ/);
  assert.equal(await name('/products/6?lang=tr'), uz, 'tarjima yo‘q bo‘lsa asosiy til');
  assert.equal((await api('GET', '/categories?lang=ru')).body.items[0].name, 'Электроника');
  assert.equal((await api('GET', `/products?search=${encodeURIComponent('колонка')}&lang=ru`)).body.items[0].id, 6);

  const { token } = await newCustomer();
  await prisma.product.update({ where: { id: 6 }, data: { stock: 9 } });
  assert.match((await api('POST', '/cart?lang=en', { token, body: { productId: 6, quantity: 1 } })).body.items[0].name, /Portable/);
  await api('POST', '/orders', { token, body: checkout });
  assert.match((await api('GET', '/orders/my?lang=ru', { token })).body.items[0].items[0].name, /Портативная/);

  const add = (body) => api('POST', '/admin/languages', { token: admin, body });
  assert.equal((await add({ code: 'tr', name: 'Türkçe', flag: '🇹🇷' })).status, 201);
  assert.equal((await add({ code: 'tr', name: 'Türkçe' })).status, 409);
  assert.equal((await add({ code: 'x1', name: 'Yomon' })).status, 400);
  const translate = (translations) => api('PUT', '/admin/products/6', { token: admin, body: { translations } });
  const { translations } = (await translate({ tr: { name: 'Taşınabilir hoparlör', description: '' }, ru: { name: 'Колонка' } })).body.product;
  assert.deepEqual(translations, { tr: { name: 'Taşınabilir hoparlör' }, ru: { name: 'Колонка' } });
  assert.equal(await name('/products/6?lang=tr'), 'Taşınabilir hoparlör');
  assert.equal((await translate({ qq: { name: 'x' } })).status, 400);

  await api('PUT', '/admin/languages/tr', { token: admin, body: { isActive: false } });
  assert.deepEqual((await api('GET', '/languages')).body.items.map((l) => l.code), ['uz', 'ru', 'en', 'zh']);
  assert.equal((await api('PUT', '/admin/languages/uz', { token: admin, body: { isActive: false } })).status, 400);
});
