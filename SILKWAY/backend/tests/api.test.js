import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { api, base, checkout, close, newCustomer, prisma } from './helpers.js';

let admin;
before(async () => {
  const { body } = await api('POST', '/auth/login', { body: { phone: '+998 90 000 00 00', password: 'admin123' } });
  admin = body.token;
});
after(close);

const stockOf = async (id) => (await prisma.product.findUniqueOrThrow({ where: { id } })).stock;
const setStock = (id, stock) => prisma.product.update({ where: { id }, data: { stock } });

test('auth: ro‘yxat, login, xatolar', async () => {
  const user = await newCustomer();
  assert.equal(user.user.role, 'customer');
  assert.equal(user.user.passwordHash, undefined);
  assert.match(user.user.phone, /^\+998 93 \d{3} \d{2} \d{2}$/);
  const local = user.phone.slice(4);
  assert.equal((await api('POST', '/auth/register', { body: { name: 'X Y', phone: local, password: 'secret1' } })).status, 409);
  assert.equal((await api('POST', '/auth/login', { body: { phone: local, password: 'secret1' } })).status, 200);
  assert.equal((await api('POST', '/auth/login', { body: { phone: local, password: 'wrong' } })).status, 401);
  assert.equal((await api('POST', '/auth/login', { body: { phone: '900000000', password: 'anything' } })).status, 401);
  assert.equal((await api('POST', '/auth/register', { body: { name: 'X Y', phone: 'abc', password: 'secret1' } })).status, 400);
  // Rolni o'zi belgilay olmaydi
  const sneaky = await api('POST', '/auth/register', { body: { name: 'X Y', phone: '945550001', password: 'secret1', role: 'admin' } });
  assert.equal(sneaky.body.user.role, 'customer');
  assert.equal((await api('GET', '/auth/me')).status, 401);
  assert.equal((await api('GET', '/auth/me', { token: 'bad.token.here' })).status, 401);
});

test('auth: profil, parol, manzillar', async () => {
  const { token, phone } = await newCustomer();
  const profile = await api('PUT', '/auth/profile', {
    token, body: { name: 'Yangi Ism', email: 'a@b.uz', city: 'Buxoro', avatar: 'data:image/png;base64,AAAA', role: 'admin' },
  });
  assert.equal(profile.body.user.name, 'Yangi Ism');
  assert.equal(profile.body.user.role, 'customer');
  assert.equal((await api('GET', '/auth/me', { token })).body.user.city, 'Buxoro');
  assert.equal((await api('PUT', '/auth/profile', { token, body: { avatar: 'javascript:alert(1)' } })).status, 400);
  assert.equal((await api('PUT', '/auth/profile', { token, body: { phone: '900000000' } })).status, 409);

  const first = (await api('POST', '/auth/addresses', { token, body: { title: 'Uy', city: 'Buxoro', address: 'Navoiy 1' } })).body.addresses;
  assert.equal(first[0].isDefault, true);
  const second = (await api('POST', '/auth/addresses', { token, body: { city: 'Buxoro', address: 'Navoiy 2' } })).body.addresses;
  const list = (await api('PATCH', `/auth/addresses/${second[1].id}/default`, { token })).body.addresses;
  assert.deepEqual(list.map((a) => a.isDefault), [false, true]);
  const other = await newCustomer();
  assert.equal((await api('DELETE', `/auth/addresses/${first[0].id}`, { token: other.token })).status, 404);
  assert.equal((await api('PATCH', `/auth/addresses/${first[0].id}/default`, { token: other.token })).status, 404);
  assert.equal((await api('DELETE', `/auth/addresses/${second[1].id}`, { token })).body.addresses[0].isDefault, true);

  assert.equal((await api('PUT', '/auth/password', { token, body: { currentPassword: 'nope', newPassword: 'newpass1' } })).status, 400);
  const changed = await api('PUT', '/auth/password', { token, body: { currentPassword: 'secret1', newPassword: 'newpass1' } });
  assert.equal(changed.status, 200);
  assert.equal((await api('GET', '/auth/me', { token })).status, 401, 'eski token bekor bo‘lishi kerak');
  assert.equal((await api('GET', '/auth/me', { token: changed.body.token })).status, 200);
  assert.equal((await api('POST', '/auth/login', { body: { phone, password: 'newpass1' } })).status, 200);
});

test('mahsulotlar: filtr, saralash, sahifalash', async () => {
  const get = async (q) => (await api('GET', `/products?${new URLSearchParams(q)}`)).body;
  const all = await get({ limit: 100 });
  assert.equal(all.total, 16);
  const page2 = await get({ limit: 9, page: 2 });
  assert.equal(page2.items.length, 7);
  assert.equal(page2.totalPages, 2);
  assert.ok(all.items.every((p) => Number.isInteger(p.stock) && p.warehouseName === 'Toshkent ombori'));
  assert.ok(all.items.every((p) => p.rating === 0 && p.reviewsCount === 0), 'reyting faqat haqiqiy sharhlardan');
  assert.deepEqual((await get({ search: 'Demo Do' })).items.map((p) => p.storeName), ['Demo Do‘kon', 'Demo Do‘kon']);
  assert.equal((await get({ category: 'Goʻzallik' })).total, 1);
  assert.equal((await get({ category: 'Elektronika', sub: 'laptops' })).items[0].id, 102);
  assert.equal((await get({ search: 'sw-wh-005' })).total, 1);
  assert.equal((await get({ search: '%' })).items.every((p) => /%/.test(JSON.stringify(p))), true);
  assert.ok(!(await get({ inStockOnly: true, limit: 100 })).items.some((p) => p.id === 106));
  const cheap = (await get({ sortBy: 'cheap', minPrice: 200000, maxPrice: 500000 })).items.map((p) => p.price);
  assert.ok(cheap.length > 1 && cheap[0] >= 200000 && cheap.at(-1) <= 500000);
  assert.deepEqual(cheap, [...cheap].sort((a, b) => a - b));
  assert.equal((await api('GET', '/products?sortBy=bad')).status, 400);
  assert.equal((await api('GET', '/products/1')).body.product.category, 'Elektronika');
  assert.equal((await api('GET', '/products/99999')).status, 404);
  assert.equal((await api('GET', '/products/abc')).status, 400);
  assert.equal((await api('GET', '/categories')).body.items.length, 5);
});

test('savat: birlashtirish, qoldiq chegarasi, begona qator', async () => {
  const { token } = await newCustomer();
  assert.equal((await api('GET', '/cart')).status, 401);
  await setStock(6, 5);
  const add = (body) => api('POST', '/cart', { token, body });
  await add({ productId: 6, quantity: 2, color: 'Qora' });
  const merged = await add({ productId: 6, quantity: 1, color: 'Qora' });
  assert.equal(merged.body.items.length, 1);
  assert.equal(merged.body.items[0].quantity, 3);
  // Qoldiq boshqa rang bilan umumiy: 5 - 3 = 2
  const other = await add({ productId: 6, quantity: 9, color: 'Moviy' });
  assert.equal(other.body.clamped, true);
  assert.equal(other.body.items[1].quantity, 2);
  assert.equal((await add({ productId: 6, color: 'Moviy' })).body.code, 'MAX_STOCK');
  assert.equal((await add({ productId: 106 })).body.code, 'OUT_OF_STOCK');
  assert.equal((await add({ productId: 6, color: 'Yo‘q rang' })).status, 400);
  assert.equal((await add({ productId: 6, quantity: -1 })).status, 400);
  const id = merged.body.items[0].cartItemId;
  assert.equal((await api('PATCH', `/cart/${id}`, { token, body: { quantity: 4 } })).status, 409);
  assert.equal((await api('PATCH', `/cart/${id}`, { token, body: { quantity: 1 } })).body.items[0].quantity, 1);
  const stranger = await newCustomer();
  assert.equal((await api('DELETE', `/cart/${id}`, { token: stranger.token })).status, 404);
  assert.equal((await api('PATCH', `/cart/${id}`, { token: stranger.token, body: { quantity: 1 } })).status, 404);
  assert.equal((await api('DELETE', `/cart/${id}`, { token })).body.items.length, 1);
  assert.equal((await api('DELETE', '/cart', { token })).body.items.length, 0);
  // Parallel qo'shish takror qator yaratmaydi
  await Promise.all(Array.from({ length: 5 }, () => add({ productId: 1, quantity: 1 })));
  const cart = (await api('GET', '/cart', { token })).body.items;
  assert.deepEqual(cart.map((i) => i.quantity), [5]);
});

test('sevimlilar', async () => {
  const { token } = await newCustomer();
  const toggle = () => api('POST', '/wishlist/toggle', { token, body: { productId: 3 } });
  assert.equal((await toggle()).body.added, true);
  assert.equal((await api('GET', '/wishlist', { token })).body.items[0].id, 3);
  assert.equal((await toggle()).body.added, false);
  await toggle();
  assert.equal((await api('DELETE', '/wishlist', { token })).body.items.length, 0);
  assert.equal((await api('POST', '/wishlist/toggle', { token, body: { productId: 99999 } })).status, 404);
});

test('buyurtma: summa, 50% avans, qoldiq, kuzatuv, bekor qilish', async () => {
  const { token } = await newCustomer();
  await setStock(6, 10);
  assert.equal((await api('POST', '/orders', { token, body: checkout })).body.code, 'EMPTY_CART');
  await api('POST', '/cart', { token, body: { productId: 6, quantity: 3 } }); // 3 x 145 000
  const wrong = await api('POST', '/orders', { token, body: { ...checkout, expectedTotal: 1 } });
  assert.equal(wrong.body.code, 'PRICE_CHANGED');
  assert.equal(await stockOf(6), 10);
  // Mijoz yuborgan summalar e'tiborga olinmaydi
  const { status, body } = await api('POST', '/orders', { token, body: { ...checkout, expectedTotal: 460000, total: 5, subtotal: 5 } });
  assert.equal(status, 201);
  const { order } = body;
  assert.match(order.orderNumber, /^SW-1\d{4}$/);
  assert.deepEqual(
    [order.subtotal, order.deliveryFee, order.total, order.advancePayment, order.remainingBalance],
    [435000, 25000, 460000, 230000, 230000],
  );
  assert.equal(await stockOf(6), 7);
  assert.equal((await api('GET', '/cart', { token })).body.items.length, 0);
  assert.equal((await api('GET', '/orders/my', { token })).body.items.length, 1);

  const stranger = await newCustomer();
  assert.equal((await api('GET', '/orders/my', { token: stranger.token })).body.items.length, 0);
  assert.equal((await api('GET', `/orders/track/${order.orderNumber.toLowerCase()}`, { token })).body.order.address, 'Amir Temur 45');
  for (const viewer of [undefined, stranger.token]) {
    const pub = (await api('GET', `/orders/track/${order.orderNumber}`, { token: viewer })).body.order;
    assert.equal(pub.recipient, 'A*** V***');
    for (const field of ['phone', 'address', 'total', 'items', 'notes', 'id']) assert.equal(pub[field], undefined, field);
  }
  assert.equal((await api('GET', '/orders/track/SW-00000')).status, 404);
  assert.equal((await api('GET', '/orders/track/%25')).status, 404);

  const patch = (body) => api('PATCH', `/admin/orders/${order.orderNumber}/status`, { token: admin, body });
  assert.equal((await patch({ status: 'Yo‘q holat' })).status, 400);
  const updated = await patch({ status: 'Confirmed', trackingCode: 'UZ-1' });
  assert.equal(updated.body.order.history.length, 2);
  assert.equal((await api('GET', '/orders/track/uz-1')).body.order.status, 'Confirmed');
  await patch({ status: 'Cancelled' });
  await patch({ status: 'Cancelled' });
  assert.equal(await stockOf(6), 10, 'qoldiq faqat bir marta qaytadi');
  await setStock(6, 1);
  assert.equal((await patch({ status: 'Confirmed' })).body.code, 'OUT_OF_STOCK');
  await setStock(6, 10);
  assert.equal((await patch({ status: 'Confirmed' })).status, 200);
  assert.equal(await stockOf(6), 7);
});

test('buyurtma: viloyat tarifi, bepul chegara, pickup va to‘liq oldindan to‘lov', async () => {
  const { token } = await newCustomer();
  await setStock(6, 50);
  const put = (body) => api('PUT', '/admin/delivery', { token: admin, body });
  const order = async (productId, extra = {}) => {
    await api('POST', '/cart', { token, body: { productId } });
    return (await api('POST', '/orders', { token, body: { ...checkout, ...extra } })).body.order;
  };
  assert.equal((await put({ rules: [{ region: 'Buxoro viloyati', fee: 40000, freeFrom: 100000 }, { region: 'Xorazm viloyati', fee: 60000 }] })).status, 200);
  assert.equal((await put({ rules: [{ region: 'Buxoro viloyati', fee: 1 }, { region: 'Buxoro viloyati', fee: 2 }] })).status, 400);
  assert.equal((await put({ rules: [{ region: 'Marsda', fee: 1 }] })).status, 400);
  const open = (await api('GET', '/delivery')).body;
  assert.deepEqual([open.baseFee, open.freeFrom, open.rules.length, open.regions.length], [25000, 500000, 2, 14]);
  assert.ok(!/profit|commission/i.test(JSON.stringify(open)));
  assert.equal((await order(6)).deliveryFee, 25000);
  assert.equal((await order(6, { region: 'Xorazm viloyati' })).deliveryFee, 60000);
  assert.equal((await order(6, { region: 'Buxoro viloyati' })).deliveryFee, 0, '145 000 ≥ 100 000');
  assert.equal((await order(6, { deliveryType: 'pickup' })).deliveryFee, 0);
  const full = await order(6, { paymentPlan: 'full' });
  assert.deepEqual([full.advancePayment, full.remainingBalance, full.paymentPlan], [170000, 0, 'full']);
  const paid = await api('PATCH', `/admin/orders/${full.id}/status`, { token: admin, body: { paymentStatus: 'advance_paid' } });
  assert.equal(paid.body.order.paymentStatus, 'paid');
  await put({ rules: [] });
});

test('buyurtma: parallel so‘rovlarda ortiqcha sotilmaydi', async () => {
  await setStock(5, 3);
  const buyers = await Promise.all(Array.from({ length: 6 }, newCustomer));
  await Promise.all(buyers.map((b) => api('POST', '/cart', { token: b.token, body: { productId: 5 } })));
  const results = await Promise.all(buyers.map((b) => api('POST', '/orders', { token: b.token, body: checkout })));
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 201, 201, 409, 409, 409]);
  assert.equal(await stockOf(5), 0);
  const loser = buyers[results.findIndex((r) => r.status === 409)];
  assert.equal((await api('GET', '/cart', { token: loser.token })).body.items.length, 1, 'xatoda savat saqlanadi');

  const double = await newCustomer();
  await api('POST', '/cart', { token: double.token, body: { productId: 1 } });
  const twice = await Promise.all([1, 2].map(() => api('POST', '/orders', { token: double.token, body: checkout })));
  assert.deepEqual(twice.map((r) => r.status).sort(), [201, 400], 'ikki marta bosish bitta buyurtma beradi');
});

test('admin: himoya barcha endpointlarda', async () => {
  const { token } = await newCustomer();
  const { paths } = await (await fetch(`${base}/api/docs.json`)).json();
  const routes = Object.entries(paths)
    .filter(([p]) => p.startsWith('/api/admin'))
    .flatMap(([p, methods]) => Object.keys(methods).map((m) => [m.toUpperCase(), p.slice(4).replace(/\{\w+\}/, '1')]));
  assert.equal(routes.length, 38);
  for (const [method, path] of routes) {
    assert.equal((await api(method, path)).status, 401, `${method} ${path}`);
    assert.equal((await api(method, path, { token })).status, 403, `${method} ${path}`);
  }
});

test('admin: mahsulot va toifa CRUD', async () => {
  const call = (method, path, body) => api(method, `/admin${path}`, { token: admin, body });
  const category = (await call('POST', '/categories', { name: 'Kitoblar' })).body.category;
  assert.equal((await call('POST', '/categories', { name: 'kitoblar' })).status, 409);
  const created = await call('POST', '/products', {
    name: 'Kitob', categoryId: category.id, warehouseId: 'wh-tashkent', price: 50000, oldPrice: 100000, stock: 4,
  });
  assert.equal(created.status, 201);
  const { id, discount, rating } = created.body.product;
  assert.ok(id > 110);
  assert.equal(discount, '-50%');
  assert.equal(rating, 0);
  assert.equal((await call('POST', '/products', { name: 'Kitob', categoryId: 'yoq', warehouseId: 'wh-tashkent', price: 1 })).status, 400);
  assert.equal((await call('POST', '/products', { name: 'Kitob', categoryId: category.id, warehouseId: 'yoq', price: 1 })).body.code, 'INVALID_WAREHOUSE');
  assert.equal((await call('POST', '/products', { name: 'K2', sku: 'SW-ST-001', categoryId: category.id, warehouseId: 'wh-tashkent', price: 1 })).status, 409);
  assert.equal((await call('POST', '/products', { name: 'K3', categoryId: category.id, warehouseId: 'wh-tashkent', price: 1, images: ['javascript:alert(1)'] })).status, 400);

  assert.equal((await call('PATCH', `/products/${id}/stock`, { delta: -1 })).body.product.stock, 3);
  assert.equal((await call('PATCH', `/products/${id}/stock`, { delta: -9 })).status, 409);
  assert.equal((await call('PATCH', `/products/${id}/stock`, { stock: 7 })).body.product.stock, 7);
  assert.equal((await call('PATCH', `/products/${id}/stock`, {})).status, 400);
  const edited = (await call('PUT', `/products/${id}`, { price: 80000 })).body.product;
  assert.deepEqual([edited.price, edited.discount, edited.stock], [80000, '-20%', 7]);
  await call('PUT', `/products/${id}`, { isActive: false });
  assert.equal((await api('GET', `/products/${id}`)).status, 404, 'yashirilgan mahsulot ko‘rinmaydi');
  await call('PUT', `/products/${id}`, { isActive: true });
  assert.equal((await api('GET', `/products/${id}`)).status, 200);

  await call('PUT', `/categories/${category.id}`, { active: false });
  assert.equal((await api('GET', `/products/${id}`)).status, 404, 'nofaol toifa mahsuloti ko‘rinmaydi');
  assert.equal((await call('GET', '/products?search=Kitob')).body.total, 1);
  assert.equal((await call('DELETE', `/categories/${category.id}`)).body.code, 'CATEGORY_NOT_EMPTY');
  assert.equal((await call('DELETE', `/products/${id}`)).status, 200);
  assert.equal((await call('DELETE', `/products/${id}`)).status, 404);
  assert.equal((await call('DELETE', `/categories/${category.id}`)).status, 200);
});

test('admin: mahsulot o‘chirilsa ham buyurtma tarixi qoladi; dashboard va mijozlar', async () => {
  const call = (method, path, body) => api(method, `/admin${path}`, { token: admin, body });
  const categoryId = (await api('GET', '/categories')).body.items[0].id;
  const product = (await call('POST', '/products', { name: 'Vaqtinchalik', categoryId, warehouseId: 'wh-tashkent', price: 600000, stock: 2 })).body.product;
  const buyer = await newCustomer();
  await api('POST', '/cart', { token: buyer.token, body: { productId: product.id } });
  await api('POST', '/orders', { token: buyer.token, body: checkout });
  await call('DELETE', `/products/${product.id}`);
  const [item] = (await api('GET', '/orders/my', { token: buyer.token })).body.items[0].items;
  assert.deepEqual([item.name, item.productId, item.price], ['Vaqtinchalik', null, 600000]);

  const before = (await call('GET', '/dashboard')).body;
  assert.equal(before.totalProducts, await prisma.product.count());
  assert.equal(before.totalOrders, await prisma.order.count());
  assert.equal(before.recentOrders.length, 5);
  const row = (await call('GET', '/customers?limit=100')).body.items.find((c) => c.id === buyer.user.id);
  assert.deepEqual([row.ordersCount, row.totalSpent], [1, 600000]);
  const [latest] = (await call('GET', '/orders?limit=1')).body.items;
  await call('PATCH', `/orders/${latest.id}/status`, { status: 'Cancelled' });
  assert.equal((await call('GET', '/dashboard')).body.totalRevenue, before.totalRevenue - 600000);
});

test('hujjat va umumiy xatolar', async () => {
  const docs = await (await fetch(`${base}/api/docs.json`)).json();
  const count = Object.values(docs.paths).reduce((n, methods) => n + Object.keys(methods).length, 0);
  assert.equal(count, 75);
  const html = await fetch(`${base}/api/docs/`);
  assert.equal(html.status, 200);
  assert.match(await html.text(), /swagger-ui/);
  assert.equal((await api('GET', '/nope')).status, 404);
  const broken = await fetch(`${base}/api/auth/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{bad' });
  assert.equal(broken.status, 400);
  const cors = await fetch(`${base}/api/categories`, { headers: { origin: 'https://evil.example' } });
  assert.equal(cors.headers.get('access-control-allow-origin'), null);
});
