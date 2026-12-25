import { cp } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import prisma from '../src/lib/prisma.js';
import { env } from '../src/lib/env.js';
import { normalizePhone } from '../src/lib/phone.js';
import { UPLOAD_DIR } from '../src/lib/uploads.js';
import { seedCategories, seedProducts } from './seed-data.js';
import { seedImages } from './seed-images.js';
import { categoryTranslations, productTranslations } from './seed-translations.js';

// Qayta ishga tushirish xavfsiz: mavjud yozuvlar (admin o'zgartirishlari) ustidan yozilmaydi.
const isProd = env.NODE_ENV === 'production';

async function seedUser({ phone, password, ...data }) {
  const normalized = normalizePhone(phone);
  if (await prisma.user.findUnique({ where: { phone: normalized } })) return null;
  const user = await prisma.user.create({
    data: { ...data, phone: normalized, passwordHash: await bcrypt.hash(password, 10) },
  });
  console.log(`+ ${data.role}: ${normalized}`);
  return user;
}

async function main() {
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  if (isProd && (!adminPassword || adminPassword.length < 10)) {
    throw new Error("Production seed uchun SEED_ADMIN_PASSWORD (kamida 10 belgi) kerak");
  }

  await prisma.language.createMany({
    data: [
      { code: 'uz', name: "O'zbekcha", flag: '🇺🇿', sortOrder: 0 },
      { code: 'ru', name: 'Русский', flag: '🇷🇺', sortOrder: 1 },
      { code: 'en', name: 'English', flag: '🇬🇧', sortOrder: 2 },
      { code: 'zh', name: '中文', flag: '🇨🇳', sortOrder: 3 },
    ],
    skipDuplicates: true,
  });

  for (const { id, ...category } of seedCategories) {
    await prisma.category.upsert({ where: { slug: category.slug }, update: {}, create: { id, ...category } });
  }
  const categories = new Map((await prisma.category.findMany()).map((c) => [c.name, c.id]));

  await prisma.warehouse.createMany({
    data: [{ id: 'wh-tashkent', name: 'Toshkent ombori', city: 'Toshkent shahri' }],
    skipDuplicates: true,
  });

  // Demo rasmlar tashqi saytga bog'liq bo'lmasin: serverning o'z papkasidan beriladi
  await cp(fileURLToPath(new URL('./seed-images', import.meta.url)), path.join(UPLOAD_DIR, 'seed'), { recursive: true });

  const { count } = await prisma.product.createMany({
    data: seedProducts
      .filter((p) => categories.has(p.category))
      .map(({ category, ...p }) => ({ ...p, images: seedImages[p.sku] ?? [], categoryId: categories.get(category), warehouseId: 'wh-tashkent' })),
    skipDuplicates: true,
  });
  // Eski seed Unsplash havolalarini yozgan (biri o'lik, ko'pi sekin). Xodim almashtirgan rasmga tegilmaydi
  for (const product of await prisma.product.findMany({ where: { sku: { in: Object.keys(seedImages) } }, select: { id: true, sku: true, images: true } })) {
    if (product.images.length && product.images.every((url) => url.startsWith('https://images.unsplash.com/'))) {
      await prisma.product.update({ where: { id: product.id }, data: { images: seedImages[product.sku] } });
    }
  }
  // Faqat hali tarjimasi yo'q yozuvlar to'ldiriladi
  for (const [slug, translations] of Object.entries(categoryTranslations)) {
    await prisma.category.updateMany({ where: { slug, translations: { equals: {} } }, data: { translations } });
  }
  for (const [sku, translations] of Object.entries(productTranslations)) {
    await prisma.product.updateMany({ where: { sku, translations: { equals: {} } }, data: { translations } });
  }
  // Seed aniq ID'lar bilan yozadi, shuning uchun ketma-ketlikni oxirgi ID'ga suramiz
  await prisma.$executeRaw`SELECT setval(pg_get_serial_sequence('"Product"', 'id'), GREATEST((SELECT MAX(id) FROM "Product"), 1))`;

  await prisma.deliveryConfig.upsert({ where: { id: 1 }, update: {}, create: { id: 1, baseFee: 25000, freeFrom: 500000 } });

  await seedUser({
    name: 'Silkway Boss',
    phone: process.env.SEED_ADMIN_PHONE || '+998900000000',
    password: adminPassword || 'admin123',
    email: 'admin@silkway.uz',
    role: 'boss',
    city: 'Toshkent shahri',
  });
  if (!isProd) {
    await seedUser({
      name: 'Demo Menejer',
      phone: '+998901112233',
      password: 'manager123',
      role: 'manager',
      city: 'Toshkent shahri',
    });
    const seller = await seedUser({
      name: 'Demo Sotuvchi',
      phone: '+998902223344',
      password: 'seller123',
      role: 'seller',
      city: 'Toshkent shahri',
    });
    if (seller) {
      await prisma.sellerProfile.create({ data: { userId: seller.id, shopName: 'Demo Do‘kon', status: 'approved' } });
      await prisma.product.updateMany({ where: { sku: { in: ['SW-WH-108', 'SW-ST-110'] }, sellerId: null }, data: { sellerId: seller.id } });
    }
    await prisma.courier.createMany({
      data: [
        { name: 'Demo Kuryer 1', phone: '+998900000101', vehicle: 'car' },
        { name: 'Demo Kuryer 2', phone: '+998900000102', vehicle: 'moto' },
      ],
      skipDuplicates: true,
    });
    await seedUser({
      name: 'Demo Mijoz',
      phone: '+998901234567',
      password: 'password123',
      role: 'customer',
      city: 'Toshkent shahri',
    });
  }
  console.log(`Seed tayyor: ${categories.size} toifa, ${count} yangi mahsulot`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
