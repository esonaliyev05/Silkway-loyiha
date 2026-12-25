import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { api, checkout, close, newCustomer, prisma } from './helpers.js';

let boss;
let manager;
const login = async (phone, password) => api('POST', '/auth/login', { body: { phone, password } });
const as = (token) => (method, path, body) => api(method, `/admin${path}`, { token, body });
before(async () => {
  boss = as((await login('900000000', 'admin123')).body.token);
  manager = as((await login('901112233', 'manager123')).body.token);
});
after(close);

const buy = async (productId, quantity = 1, extra = {}) => {
  const { token, user } = await newCustomer();
  await api('POST', '/cart', { token, body: { productId, quantity } });
  const { status, body } = await api('POST', '/orders', { token, body: { ...checkout, ...extra } });
  assert.equal(status, 201);
  return { ...body.order, token, userId: user.id };
};

test('rollar: menejer ishlaydi, boss bo‘limlariga kirolmaydi', async () => {
  for (const path of ['/dashboard', '/products', '/categories', '/languages', '/orders', '/customers', '/couriers', '/stock-movements', '/warehouses', '/sellers']) {
    assert.equal((await manager('GET', path)).status, 200, path);
  }
  for (const [method, path, body] of [
    ['GET', '/finance'], ['GET', '/managers'], ['GET', '/activity'], ['GET', '/telegram'], ['GET', '/delivery'],
    ['PUT', '/delivery', { baseFee: 1 }], ['PUT', '/sellers/1', { status: 'approved' }],
    ['POST', '/sellers', { name: 'X Y', phone: '901110001', password: 'secret1', shopName: 'X do‘kon' }], ['POST', '/managers', { name: 'X Y', phone: '901110000', password: 'secret1' }],
    ['POST', '/languages', { code: 'tr', name: 'Turk' }], ['PUT', '/languages/ru', { isActive: false }], ['PUT', '/telegram', { lowStock: false }],
  ]) {
    assert.equal((await manager(method, path, body)).status, 403, `${method} ${path}`);
  }
  const mine = (await manager('GET', '/dashboard')).body;
  const full = (await boss('GET', '/dashboard')).body;
  for (const key of ['totalRevenue', 'todayRevenue', 'monthRevenue', 'advanceCollected', 'advanceDue', 'remainingDue', 'monthProfit']) {
    assert.equal(mine[key], undefined, key);
    assert.equal(typeof full[key], 'number', key);
  }
});

test('boss: menejer hisobi, bloklash sessiyani darhol tugatadi', async () => {
  const created = await boss('POST', '/managers', { name: 'Yangi Menejer', phone: '931234567', password: 'secret1' });
  assert.equal(created.status, 201);
  assert.equal(created.body.manager.passwordHash, undefined);
  const { id } = created.body.manager;
  assert.equal((await boss('POST', '/managers', { name: 'Boshqa', phone: '931234567', password: 'secret1' })).status, 409);

  const { token, user } = (await login('931234567', 'secret1')).body;
  assert.equal(user.role, 'manager');
  assert.equal((await as(token)('GET', '/orders')).status, 200);
  await boss('PUT', `/managers/${id}`, { isActive: false });
  assert.equal((await as(token)('GET', '/orders')).status, 401);
  assert.equal((await login('931234567', 'secret1')).body.code, 'ACCOUNT_DISABLED');
  await boss('PUT', `/managers/${id}`, { isActive: true, password: 'secret2' });
  assert.equal((await login('931234567', 'secret1')).status, 401);
  assert.equal((await login('931234567', 'secret2')).status, 200);

  // Bu yo'l bilan mijoz yoki bossni o'zgartirib bo'lmaydi
  const owner = await prisma.user.findFirst({ where: { role: 'boss' } });
  assert.equal((await boss('PUT', `/managers/${owner.id}`, { isActive: false })).status, 404);
  const { items } = (await boss('GET', '/activity')).body;
  assert.ok(items.some((a) => a.action.includes('Yangi Menejer (yangi parol)') && a.role === 'boss'));
  assert.ok(!JSON.stringify(items).includes('secret2'));
});

test('kuryer: qo‘shish, biriktirish, mijozga faqat yetkazishda ko‘rinadi', async () => {
  const courier = (await manager('POST', '/couriers', { name: 'Kuryer Ali', phone: '935556677', vehicle: 'moto' })).body.courier;
  assert.equal((await manager('POST', '/couriers', { name: 'Kuryer 2', phone: '935556677', vehicle: 'car' })).status, 409);
  const order = await buy(6);
  const patch = (body) => manager('PATCH', `/orders/${order.id}/status`, body);
  const seen = async () => (await api('GET', '/orders/my', { token: order.token })).body.items[0].courier;

  assert.equal((await patch({ courierId: courier.id })).body.order.courier.name, 'Kuryer Ali');
  assert.equal(await seen(), null);
  await patch({ status: 'Out for Delivery' });
  assert.deepEqual(await seen(), { name: 'Kuryer Ali', phone: '+998 93 555 66 77' });
  assert.equal((await api('GET', `/orders/track/${order.orderNumber}`)).body.order.courier, undefined, 'begonaga ko‘rinmaydi');

  const find = async () => (await manager('GET', '/couriers')).body.items.find((c) => c.id === courier.id);
  assert.deepEqual((await find()).activeDeliveries.map((o) => o.orderNumber), [order.orderNumber]);
  await patch({ status: 'Delivered' });
  assert.deepEqual([(await find()).activeDeliveries.length, (await find()).deliveredCount], [0, 1]);

  await manager('PUT', `/couriers/${courier.id}`, { isActive: false });
  const next = await buy(6);
  assert.equal((await manager('PATCH', `/orders/${next.id}/status`, { courierId: courier.id })).body.code, 'INVALID_COURIER');
});

test('ombor harakati: buyurtma, bekor qilish va qo‘lda o‘zgartirish yoziladi', async () => {
  await manager('PATCH', '/products/6/stock', { stock: 20 });
  const order = await buy(6, 3);
  await manager('PATCH', `/orders/${order.id}/status`, { status: 'Cancelled' });
  await manager('PATCH', '/products/6/stock', { delta: -2 });
  const { items } = (await manager('GET', '/stock-movements?productId=6&limit=3')).body;
  assert.deepEqual(items.map((m) => [m.reason, m.delta, m.stockAfter]), [['adjustment', -2, 18], ['cancelled', 3, 20], ['order', -3, 17]]);
  assert.deepEqual(items.map((m) => m.userName), ['Demo Menejer', 'Demo Menejer', 'Test Mijoz']);
  assert.equal(items[1].orderNumber, order.orderNumber);

  const results = await Promise.all(Array.from({ length: 6 }, () => manager('PATCH', '/products/6/stock', { delta: -4 })));
  assert.equal(results.filter((r) => r.status === 200).length, 4, 'parallel kamaytirish minusga tushmaydi');
  assert.equal((await prisma.product.findUnique({ where: { id: 6 } })).stock, 2);
});

test('moliya: avans, qoldiq, foyda va komissiya ulushi; bekor va qaytarilgan kirmaydi', async () => {
  await prisma.order.deleteMany();
  await manager('PATCH', '/products/6/stock', { stock: 50 });
  await boss('PUT', '/delivery', { profitMarginPercent: 20, sellerCommissionPercent: 10 });
  const local = await buy(6, 2, { deliveryType: 'pickup' }); // 290 000
  const market = await buy(108, 1, { deliveryType: 'pickup' });
  const gone = await buy(6);
  const refunded = await buy(6);
  await manager('PATCH', `/orders/${local.id}/status`, { paymentStatus: 'paid' });
  await manager('PATCH', `/orders/${gone.id}/status`, { status: 'Cancelled' });
  await manager('PATCH', `/orders/${refunded.id}/status`, { paymentStatus: 'refunded' });
  // Foyda ulushi keyin o'zgarsa, eski buyurtmalar foydasi o'zgarmaydi
  await boss('PUT', '/delivery', { profitMarginPercent: 50, sellerCommissionPercent: 50 });

  const { summary, sources, months } = (await boss('GET', '/finance')).body;
  assert.equal(summary.orders, 2);
  assert.equal(summary.revenue, local.total + market.total);
  assert.equal(summary.advanceCollected, local.advancePayment);
  assert.equal(summary.advanceDue, market.advancePayment);
  assert.equal(summary.remainingCollected, local.remainingBalance);
  assert.equal(summary.remainingDue, market.remainingBalance);
  assert.equal(summary.profit, Math.round(local.subtotal * 0.2 + market.subtotal * 0.1));
  assert.deepEqual(sources.map((s) => [s.source, s.goods]), [['sellers', market.subtotal], ['silkway', local.subtotal]]);
  assert.equal(months.length, 1);
  assert.equal((await boss('GET', '/finance?to=2020-01-01')).body.summary.revenue, 0);
  assert.equal((await boss('GET', '/dashboard')).body.advanceDue, market.advancePayment);
  assert.equal((await boss('GET', '/dashboard')).body.monthProfit, summary.profit);

  const today = new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
  assert.equal((await manager('GET', `/orders?from=${today}&to=${today}`)).body.total, 4);
  assert.equal((await manager('GET', '/orders?to=2020-01-01')).body.total, 0);
  assert.equal((await manager('GET', '/orders?from=kecha')).status, 400);
  // Foyda ulushi mijozlarga chiqmaydi
  assert.ok(!JSON.stringify((await api('GET', '/orders/my', { token: local.token })).body).includes('profit'));
});

test('mijoz: daraja va izoh mijozga ko‘rinmaydi', async () => {
  const { token, user } = await newCustomer();
  assert.equal((await manager('PUT', `/customers/${user.id}`, { tier: 'Gold', adminNote: 'Ulgurji oladi' })).status, 200);
  const row = (await manager('GET', '/customers?limit=100')).body.items.find((c) => c.id === user.id);
  assert.deepEqual([row.tier, row.adminNote], ['Gold', 'Ulgurji oladi']);
  const me = (await api('GET', '/auth/me', { token })).body.user;
  assert.deepEqual([me.tier, me.adminNote], ['Gold', undefined]);
  assert.equal((await manager('PUT', `/customers/${user.id}`, { tier: 'Boss' })).status, 400);
});

test('telegram sozlamalari: saqlanadi, bot o‘chiq bo‘lsa sinov xabari tushunarli xato beradi', async () => {
  const { body } = await boss('PUT', '/telegram', { lowStock: false });
  assert.deepEqual(body.settings, { newOrders: true, statusChanges: true, lowStock: false });
  assert.equal((await boss('POST', '/telegram/test')).body.code, 'TELEGRAM_OFF');
});

test('buyurtma qidiruvi: raqam, qabul qiluvchi va telefon bo‘yicha', async () => {
  const order = await buy(6, 1, { recipient: 'Qidiruv Sinovi', phone: '+998 97 765 43 21' });
  const find = async (search) =>
    (await manager('GET', `/orders?search=${encodeURIComponent(search)}`)).body.items.map((o) => o.orderNumber);
  for (const search of [order.orderNumber, order.orderNumber.toLowerCase(), 'qidiruv', '97 765 43', '4321']) {
    assert.deepEqual(await find(search), [order.orderNumber], search);
  }
  assert.deepEqual(await find('100%_'), [], 'maxsus belgilar oddiy matn');
});
