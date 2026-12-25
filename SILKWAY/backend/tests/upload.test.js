import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { after, test } from 'node:test';
import sharp from 'sharp';

// Yuklangan fayllar ishchi uploads/ papkasiga tushmasin
const directory = await mkdtemp(path.join(os.tmpdir(), 'silkway-upload-'));
process.env.UPLOAD_DIR = directory;
const { api, base, close, newCustomer, prisma } = await import('./helpers.js');

after(async () => {
  await close();
  await rm(directory, { recursive: true, force: true });
});

const login = async (phone, password) => (await api('POST', '/auth/login', { body: { phone, password } })).body.token;
const png = (width = 60, height = 40) => sharp({ create: { width, height, channels: 3, background: '#FF6600' } }).png().toBuffer();
const upload = async (token, files, field = 'images') => {
  const form = new FormData();
  files.forEach(([content, name = 'a.png', type = 'image/png']) => form.append(field, new Blob([content], { type }), name));
  const response = await fetch(`${base}/api/upload`, { method: 'POST', headers: token ? { authorization: `Bearer ${token}` } : {}, body: form });
  return { status: response.status, body: await response.json() };
};

test('rasm yuklash: xodim va sotuvchiga ruxsat, mijoz va mehmonga yo‘q', async () => {
  const image = await png();
  const customer = await newCustomer();
  assert.equal((await upload(null, [[image]])).status, 401);
  assert.equal((await upload(customer.token, [[image]])).status, 403);
  for (const [phone, password] of [['900000000', 'admin123'], ['901112233', 'manager123'], ['902223344', 'seller123']]) {
    const { status, body } = await upload(await login(phone, password), [[image], [image]]);
    assert.equal(status, 201);
    assert.equal(new Set(body.urls).size, 2);
  }
});

test('yuklangan rasm WebP bo‘lib qayta yoziladi, kichrayadi va boshqa manzildagi ilovalarga ochiladi', async () => {
  const { body } = await upload(await login('900000000', 'admin123'), [[await png(3000, 1500), '../../evil.php']]);
  const [url] = body.urls;
  assert.match(url, /^\/uploads\/products\/[\w-]+\.webp$/);
  const response = await fetch(base + url);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('content-type'), 'image/webp');
  assert.equal(response.headers.get('cross-origin-resource-policy'), 'cross-origin');
  const { format, width, height } = await sharp(Buffer.from(await response.arrayBuffer())).metadata();
  assert.deepEqual([format, width, height], ['webp', 1200, 600]);
});

test('rasm bo‘lmagan, juda katta yoki ortiqcha fayllar rad etiladi', async () => {
  const token = await login('900000000', 'admin123');
  const image = await png();
  const code = async (...args) => {
    const { status, body } = await upload(token, ...args);
    return [status, body.code];
  };
  assert.deepEqual(await code([['<script>alert(1)</script>', 'a.png']]), [400, 'INVALID_IMAGE']);
  assert.deepEqual(await code([['<svg xmlns="http://www.w3.org/2000/svg"><script/></svg>', 'a.svg', 'image/svg+xml']]), [400, 'INVALID_IMAGE']);
  assert.deepEqual(await code([[Buffer.alloc(9 * 1024 * 1024)]]), [413, 'IMAGE_TOO_LARGE']);
  assert.deepEqual(await code(Array.from({ length: 9 }, () => [image])), [400, 'TOO_MANY_IMAGES']);
  assert.deepEqual(await code([]), [400, 'INVALID_IMAGE']);
  for (const target of ['/uploads/../.env', '/uploads/%2e%2e/.env', '/uploads/products/', '/uploads/yoq.webp']) {
    assert.equal((await fetch(base + target)).status, 404, target);
  }
});

test('mahsulotga faqat http(s) yoki /uploads/ rasmi yoziladi; seed rasmlari ochiladi', async () => {
  const token = await login('900000000', 'admin123');
  const put = (images) => api('PUT', '/admin/products/6', { token, body: { images } });
  for (const bad of ['javascript:alert(1)', '/uploads/../../etc/passwd', '/etc/passwd', 'data:text/html,x', '/uploads/products/a.php']) {
    assert.equal((await put([bad])).status, 400, bad);
  }
  const { body } = await upload(token, [[await png()]]);
  assert.deepEqual((await put([body.urls[0], 'https://example.com/a.jpg'])).body.product.images, [body.urls[0], 'https://example.com/a.jpg']);

  for (const { images } of await prisma.product.findMany({ where: { id: { not: 6 } } })) {
    assert.ok(images.length);
    for (const url of images) {
      assert.ok(existsSync(path.join(directory, url.replace('/uploads/', ''))), url);
      assert.equal((await fetch(base + url)).status, 200, url);
    }
  }
});

test('kunlik statistika: bo‘sh kunlar 0, tushum faqat bossga', async () => {
  const stats = async (phone, password, days) => api('GET', `/admin/stats?days=${days}`, { token: await login(phone, password) });
  const { body } = await stats('900000000', 'admin123', 7);
  assert.equal(body.items.length, 7);
  assert.deepEqual(Object.keys(body.items[0]), ['date', 'orders', 'revenue']);
  assert.deepEqual(Object.keys((await stats('901112233', 'manager123', 30)).body.items[0]), ['date', 'orders']);
  assert.equal((await stats('900000000', 'admin123', 1000)).status, 400);
  assert.equal((await stats('902223344', 'seller123', 7)).status, 403);
});
