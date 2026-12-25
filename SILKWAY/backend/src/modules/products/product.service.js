import { z } from 'zod';
import { badRequest, conflict, notFound } from '../../lib/errors.js';
import { emit } from '../../lib/events.js';
import { BASE_LANGUAGE, LANGUAGE_CODE } from '../../lib/i18n.js';
import prisma from '../../lib/prisma.js';
import { productInclude } from '../../lib/serializers.js';
import { imageRef } from '../../lib/uploads.js';
import { recordMovements } from '../orders/order.service.js';

/**
 * Mahsulotni yozish amallari xodim (CRM) va sotuvchi kabineti uchun umumiy.
 * actor: { userId, sellerId }. sellerId berilsa, faqat shu sotuvchining mahsulotlariga ruxsat.
 */
const scope = (id, { sellerId }) => ({ id, ...(sellerId && { sellerId }) });

export const translationsOf = (fields) => z.record(z.string().regex(LANGUAGE_CODE), z.object(fields).partial());

/** Bo'sh maydonlarni tashlaydi va til ro'yxatda borligini tekshiradi */
export const cleanTranslations = async (translations) => {
  const codes = Object.keys(translations);
  const known = new Set((await prisma.language.findMany({ select: { code: true } })).map((l) => l.code));
  const unknown = codes.find((code) => code === BASE_LANGUAGE || !known.has(code));
  if (unknown) throw badRequest(`Tarjima uchun til noto‘g‘ri: ${unknown}`, 'INVALID_LANGUAGE');
  return Object.fromEntries(
    codes
      .map((code) => [
        code,
        Object.fromEntries(
          Object.entries(translations[code]).filter(([, v]) => (typeof v === 'object' ? Object.keys(v).length : v)),
        ),
      ])
      .filter(([, fields]) => Object.keys(fields).length),
  );
};

const optionalString = (max) => z.string().trim().max(max).nullable().transform((v) => v || null).optional();
const specs = z.record(z.string().max(100), z.string().max(500));
const fields = {
  name: z.string().trim().min(2, 'Mahsulot nomini kiriting').max(300),
  sku: z.string().trim().max(60).optional(),
  categoryId: z.string().min(1).max(64),
  subCategory: optionalString(60),
  warehouseId: z.string().min(1, 'Omborni tanlang').max(64),
  isActive: z.boolean().optional(),
  price: z.number().int().positive('Narx 0 dan katta bo‘lishi kerak').max(1e12),
  oldPrice: z.number().int().positive().max(1e12).nullable().optional(),
  stock: z.number().int().min(0).max(1_000_000),
  deliveryDays: z.string().trim().min(1).max(60).optional(),
  badge: optionalString(60),
  images: z.array(imageRef).max(20),
  colors: z.array(z.object({ name: z.string().trim().min(1).max(60), bg: z.string().max(100) })).max(30),
  variants: z.array(z.string().trim().min(1).max(100)).max(50),
  specs,
  description: z.string().trim().max(10000),
  translations: translationsOf({ name: z.string().trim().max(300), description: z.string().trim().max(10000), specs }),
};
export const createProductBody = z.object({
  ...fields,
  deliveryDays: fields.deliveryDays.default('1-2 kun'),
  stock: fields.stock.default(0),
  images: fields.images.default([]),
  colors: fields.colors.default([]),
  variants: fields.variants.default([]),
  specs: fields.specs.default({}),
  description: fields.description.default(''),
  translations: fields.translations.default({}),
});
export const updateProductBody = z.object(fields).partial();
export const stockBody = z
  .object({
    stock: z.number().int().min(0).max(1_000_000).optional(),
    delta: z.number().int().min(-1_000_000).max(1_000_000).optional(),
  })
  .refine((b) => (b.stock === undefined) !== (b.delta === undefined), 'stock yoki delta dan bittasini yuboring');

const discountOf = (price, oldPrice) =>
  oldPrice && oldPrice > price ? `-${Math.round((1 - price / oldPrice) * 100)}%` : null;

const assertRefs = async ({ categoryId, warehouseId, sku }, exceptId) => {
  if (categoryId && !(await prisma.category.findUnique({ where: { id: categoryId } }))) {
    throw badRequest('Toifa topilmadi', 'INVALID_CATEGORY');
  }
  if (warehouseId && !(await prisma.warehouse.findUnique({ where: { id: warehouseId } }))) {
    throw badRequest('Ombor topilmadi', 'INVALID_WAREHOUSE');
  }
  const taken = sku && (await prisma.product.findUnique({ where: { sku } }));
  if (taken && taken.id !== exceptId) throw conflict(`SKU band: ${sku}`, 'SKU_TAKEN');
};

/** Qatorni qulflab, joriy qoldiqni qaytaradi */
const lockStock = async (tx, id) => {
  const [row] = await tx.$queryRaw`SELECT stock FROM "Product" WHERE id = ${id} FOR UPDATE`;
  if (!row) throw notFound('Mahsulot topilmadi');
  return row.stock;
};

export const createProduct = async (body, { userId, sellerId = null }) => {
  const sku = body.sku || `SW-${Date.now().toString(36).toUpperCase()}`;
  await assertRefs({ ...body, sku });
  const translations = await cleanTranslations(body.translations);
  return prisma.$transaction(async (tx) => {
    const created = await tx.product.create({
      data: { ...body, translations, sku, sellerId, discount: discountOf(body.price, body.oldPrice) },
      include: productInclude,
    });
    if (created.stock) await recordMovements(tx, [{ ...created, before: 0 }], { reason: 'created', userId });
    return created;
  });
};

const writeStock = async (id, actor, build) => {
  const { product, before } = await prisma.$transaction(async (tx) => {
    const before = await lockStock(tx, id);
    const product = await tx.product.update({ where: { id }, data: build(before), include: productInclude });
    if (product.stock !== before) await recordMovements(tx, [{ ...product, before }], { reason: 'adjustment', userId: actor.userId });
    return { product, before };
  });
  if (product.stock !== before) emit('stock.changed', [{ id, name: product.name, stock: product.stock, before }]);
  return product;
};

const findOwn = async (id, actor) => {
  const existing = await prisma.product.findFirst({ where: scope(id, actor) });
  if (!existing) throw notFound('Mahsulot topilmadi');
  return existing;
};

export const updateProduct = async (id, { sku, ...data }, actor) => {
  const existing = await findOwn(id, actor);
  await assertRefs({ ...data, sku }, id);
  if (data.translations) data.translations = await cleanTranslations(data.translations);
  const oldPrice = data.oldPrice === undefined ? Number(existing.oldPrice) : data.oldPrice;
  return writeStock(id, actor, () => ({
    ...data, ...(sku && { sku }), discount: discountOf(data.price ?? Number(existing.price), oldPrice),
  }));
};

export const changeStock = async (id, { stock, delta }, actor) => {
  await findOwn(id, actor);
  return writeStock(id, actor, (before) => {
    const next = stock ?? before + delta;
    if (next < 0) throw conflict('Qoldiq 0 dan kam bo‘lishi mumkin emas', 'NEGATIVE_STOCK');
    return { stock: next };
  });
};

export const deleteProduct = async (id, actor) => {
  const { name } = await findOwn(id, actor);
  await prisma.product.delete({ where: { id } });
  return { success: true, name };
};
