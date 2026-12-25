import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { io as connect } from 'socket.io-client';
import { api, base, checkout, close, newCustomer, prisma } from './helpers.js';

let boss;
let manager;
let seller;
const login = async (phone, password) => (await api('POST', '/auth/login', { body: { phone, password } })).body;
const as = (token, prefix = '') => (method, path, body) => api(method, `${prefix}${path}`, { token, body });
before(async () => {
  boss = as((await login('900000000', 'admin123')).token, '/admin');
  manager = as((await login('901112233', 'manager123')).token, '/admin');
  seller = as((await login('902223344', 'seller123')).token, '/seller');
});
after(close);

const buy = async (token, productId, quantity = 1) => {
  await api('POST', '/cart', { token, body: { productId, quantity } });
  const { status, body } = await api('POST', '/orders', { token, body: checkout });
  assert.equal(status, 201);
  return body.order;
};
const goods = { name: 'Sotuvchi tovari', categoryId: 'cat-home', warehouseId: 'wh-tashkent', price: 90000, stock: 5 };

test('sotuvchi: ariza → faqat boss tasdiqlaydi → kabinet ochiladi → bloklansa yopiladi', async () => {
  const { token, user } = await newCustomer();
  const me = as(token, '/seller');
  assert.equal((await me('GET', '/me')).body.seller, null);
  for (const [method, path] of [['GET', '/dashboard'], ['GET', '/products'], ['POST', '/products'], ['GET', '/orders']]) {
    assert.equal((await me(method, path)).status, 403, path);
  }
  assert.equal((await me('POST', '/apply', { shopName: 'demo do‘kon' })).body.code, 'SHOP_TAKEN');
  assert.equal((await me('POST', '/apply', { shopName: 'Yangi Do‘kon', status: 'approved' })).body.seller.status, 'pending');
  assert.equal((await me('POST', '/apply', { shopName: 'Yana' })).body.code, 'ALREADY_APPLIED');
  assert.equal((await me('GET', '/products')).status, 403, 'tasdiqlanmaguncha yopiq');

  assert.equal((await manager('PUT', `/sellers/${user.id}`, { status: 'approved' })).status, 403);
  await boss('PUT', `/sellers/${user.id}`, { status: 'rejected', note: 'Hujjat kerak' });
  assert.equal((await me('GET', '/me')).body.seller.note, 'Hujjat kerak');
  await me('POST', '/apply', { shopName: 'Yangi Do‘kon' });
  await boss('PUT', `/sellers/${user.id}`, { status: 'approved' });
  assert.equal((await api('GET', '/auth/me', { token })).body.user.role, 'seller');

  const { product } = (await me('POST', '/products', { ...goods, sellerId: 'boshqa' })).body;
  assert.equal(product.sellerId, user.id);
  assert.equal((await api('GET', `/products/${product.id}`)).body.product.storeName, 'Yangi Do‘kon');
  const buyer = await newCustomer();
  await api('POST', '/cart', { token: buyer.token, body: { productId: product.id } });
  await api('POST', '/wishlist/toggle', { token: buyer.token, body: { productId: product.id } });

  await boss('PUT', `/sellers/${user.id}`, { status: 'blocked' });
  assert.equal((await me('GET', '/products')).status, 403);
  assert.equal((await api('GET', `/products/${product.id}`)).status, 404);
  assert.equal((await api('GET', '/wishlist', { token: buyer.token })).body.items.length, 0);
  assert.equal((await api('GET', '/cart', { token: buyer.token })).body.items[0].stock, 0);
  assert.equal((await api('POST', '/orders', { token: buyer.token, body: checkout })).body.code, 'OUT_OF_STOCK', 'savatdagi bloklangan tovar sotilmaydi');
});

test('sotuvchi: faqat o‘z mahsuloti, qoldig‘i va buyurtma qatorlari', async () => {
  assert.deepEqual((await seller('GET', '/products')).body.items.map((p) => p.id).sort(), [108, 110]);
  for (const [method, path, body] of [['PUT', '/products/6', { price: 1 }], ['PATCH', '/products/6/stock', { stock: 0 }], ['DELETE', '/products/6']]) {
    assert.equal((await seller(method, path, body)).status, 404, `${method} ${path}`);
  }
  assert.equal((await seller('PUT', '/products/108', { sellerId: null, price: 300000 })).body.product.storeName, 'Demo Do‘kon');
  assert.equal((await seller('PATCH', '/products/108/stock', { stock: 9 })).body.product.stock, 9);

  await boss('PUT', '/delivery', { sellerCommissionPercent: 10 });
  const { token, user } = await newCustomer();
  const { user: { id: sellerId }, token: sellerToken } = await login('902223344', 'seller123');
  const socket = connect(base, { auth: { token: sellerToken }, transports: ['websocket'], forceNew: true });
  await new Promise((resolve) => socket.once('connect', resolve));
  const incoming = new Promise((resolve) => socket.once('order:created', resolve));
  await api('POST', '/cart', { token, body: { productId: 6 } });
  const order = await buy(token, 108, 2);
  const live = await incoming;
  socket.close();
  const [row] = (await seller('GET', '/orders')).body.items;
  for (const seen of [live, row]) {
    assert.equal(seen.orderNumber, order.orderNumber);
    assert.deepEqual(seen.items.map((i) => i.productId), [108], 'begona qator ko‘rinmaydi');
    assert.deepEqual([seen.total, seen.commission, seen.payout], [600000, 60000, 540000]);
    assert.ok(!/998|Amir Temur|Valiyev/.test(JSON.stringify(seen)), 'xaridor aloqasi berilmaydi');
  }
  const dash = (await seller('GET', '/dashboard')).body;
  assert.deepEqual([dash.orders, dash.sold, dash.payout], [1, 2, 540000]);
  const mine = JSON.stringify((await api('GET', '/orders/my', { token })).body);
  assert.ok(!/profit|commission|stockTaken/i.test(mine), 'mijozga komissiya chiqmaydi');
  const line = (await manager('GET', '/sellers')).body.items.find((s) => s.id === sellerId);
  assert.deepEqual([line.productsCount, line.ordersCount, line.revenue], [2, 1, 600000]);
  assert.ok(user.id);
});

test('sharh: faqat yetkazilgan xaridor, bittadan, reyting haqiqiy o‘rtacha', async () => {
  await prisma.product.update({ where: { id: 6 }, data: { stock: 50 } });
  const review = (token, body, id = 6) => api('POST', `/products/${id}/reviews`, { token, body });
  const [a, b, stranger] = await Promise.all([newCustomer(), newCustomer(), newCustomer()]);
  assert.equal((await review(undefined, { rating: 5 })).status, 401);
  assert.equal((await review(stranger.token, { rating: 5 })).body.code, 'NOT_PURCHASED');
  const [orderA, orderB] = [await buy(a.token, 6), await buy(b.token, 6)];
  assert.equal((await review(a.token, { rating: 5 })).status, 403, 'yetkazilmaguncha yozib bo‘lmaydi');
  for (const o of [orderA, orderB]) await manager('PATCH', `/orders/${o.id}/status`, { status: 'Delivered' });
  assert.equal((await review(a.token, { rating: 6 })).status, 400);
  const results = await Promise.all([review(a.token, { rating: 5, text: 'Zo‘r' }), review(b.token, { rating: 2 })]);
  assert.deepEqual(results.map((r) => r.status), [200, 200]);
  assert.deepEqual([3.5, 2], await (async () => { const p = (await api('GET', '/products/6')).body.product; return [p.rating, p.reviewsCount]; })());
  await review(b.token, { rating: 4, text: 'O‘zgardi' });
  const list = (await api('GET', '/products/6/reviews', { token: b.token })).body;
  assert.deepEqual([list.total, list.rating, list.canReview, list.mine.text, list.breakdown[4]], [2, 4.5, true, 'O‘zgardi', 1]);
  assert.ok(list.items.every((r) => r.author === 'T*** M***'));
  assert.equal((await api('GET', '/products/6/reviews')).body.canReview, false);

  // Sotuvchi o'z tovarini olib, o'ziga baho qo'yolmaydi
  const { token } = await login('902223344', 'seller123');
  const own = await buy(token, 108);
  await manager('PATCH', `/orders/${own.id}/status`, { status: 'Delivered' });
  assert.equal((await review(token, { rating: 5 }, 108)).body.code, 'NOT_PURCHASED');
});

test('omborlar: menejer boshqaradi, mahsulotlar va qoldiq hisoblanadi', async () => {
  const { warehouse } = (await manager('POST', '/warehouses', { name: 'Samarqand ombori', city: 'Samarqand viloyati' })).body;
  assert.equal((await manager('POST', '/warehouses', { name: 'samarqand OMBORI', city: 'Samarqand viloyati' })).status, 409);
  assert.equal((await manager('POST', '/warehouses', { name: 'X ombor', city: 'Guangzhou' })).status, 400);
  await manager('PUT', '/products/6', { warehouseId: warehouse.id });
  await manager('PATCH', '/products/6/stock', { stock: 12 });
  const row = (await manager('GET', '/warehouses')).body.items.find((w) => w.id === warehouse.id);
  assert.deepEqual([row.productsCount, row.totalStock], [1, 12]);
  assert.equal((await manager('GET', `/products?warehouseId=${warehouse.id}`)).body.total, 1);
  await manager('PUT', `/warehouses/${warehouse.id}`, { isActive: false });
  assert.deepEqual((await api('GET', '/delivery/warehouses')).body.items.map((w) => w.name), ['Toshkent ombori']);
});
