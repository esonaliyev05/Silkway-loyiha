import { Router } from 'express';
import { z } from 'zod';
import { notFound } from '../../lib/errors.js';
import { BASE_LANGUAGE } from '../../lib/i18n.js';
import prisma from '../../lib/prisma.js';
import { intId, page, paginated, queryBool, route } from '../../lib/route.js';
import { productInclude, serializeProduct, visibleWhere } from '../../lib/serializers.js';

const router = Router();
const BASE = '/api/products';
const tag = 'Products';

const price = z.coerce.number().min(0).max(1e15).optional();

export const productQuery = z.object({
  ...page,
  category: z.string().trim().max(100).optional().describe('Toifa slug yoki nomi'),
  sub: z.string().trim().max(60).optional(),
  sellerId: z.string().trim().max(64).optional(),
  warehouseId: z.string().trim().max(64).optional(),
  search: z.string().trim().max(100).optional(),
  inStockOnly: queryBool,
  discountOnly: queryBool,
  minPrice: price,
  maxPrice: price,
  sortBy: z.enum(['popular', 'cheap', 'price_asc', 'expensive', 'price_desc', 'rating', 'new']).default('popular'),
});

const SORT = {
  // Eng ko'p sotilganlar
  popular: { orderItems: { _count: 'desc' } },
  cheap: { price: 'asc' },
  price_asc: { price: 'asc' },
  expensive: { price: 'desc' },
  price_desc: { price: 'desc' },
  rating: { rating: 'desc' },
  new: { createdAt: 'desc' },
};

const escapeLike = (value) => value.replace(/[\\%_]/g, '\\$&');
export const like = (value) => ({ contains: escapeLike(value), mode: 'insensitive' });
const equals = (value) => ({ equals: escapeLike(value), mode: 'insensitive' });

/** Qidiruv barcha tillardagi nom va tavsif bo'yicha ishlaydi */
const translationMatches = async (search) => {
  const languages = await prisma.language.findMany({ where: { code: { not: BASE_LANGUAGE } }, select: { code: true } });
  return languages.flatMap(({ code }) =>
    ['name', 'description'].map((field) => ({
      translations: { path: [code, field], string_contains: escapeLike(search), mode: 'insensitive' },
    })),
  );
};

export const findProducts = async (q, { includeInactive = false, sellerId, serialize } = {}) => {
  const and = [];
  if (!includeInactive) and.push(visibleWhere);
  if (sellerId ?? q.sellerId) and.push({ sellerId: sellerId ?? q.sellerId });
  if (q.warehouseId) and.push({ warehouseId: q.warehouseId });
  if (q.category) and.push({ category: { OR: [{ slug: equals(q.category) }, { name: equals(q.category) }] } });
  if (q.sub) and.push({ subCategory: equals(q.sub) });
  if (q.inStockOnly) and.push({ stock: { gt: 0 } });
  if (q.discountOnly) and.push({ discount: { not: null } });
  if (q.minPrice !== undefined) and.push({ price: { gte: q.minPrice } });
  if (q.maxPrice !== undefined) and.push({ price: { lte: q.maxPrice } });
  if (q.search) {
    const match = like(q.search);
    and.push({
      OR: [{ name: match }, { description: match }, { sku: match }, { seller: { shopName: match } }, { category: { name: match } }, ...(await translationMatches(q.search))],
    });
  }
  const where = { AND: and };
  const [items, total] = await prisma.$transaction([
    prisma.product.findMany({
      where,
      include: productInclude,
      orderBy: [SORT[q.sortBy], { id: 'desc' }],
      skip: (q.page - 1) * q.limit,
      take: q.limit,
    }),
    prisma.product.count({ where }),
  ]);
  return paginated(items.map(serialize), total, q);
};

route(router, BASE, {
  method: 'get', path: '/', tag, localized: true, summary: 'Mahsulotlar: filtr, qidiruv, saralash, sahifalash', query: productQuery,
}, ({ valid, langs }) => findProducts(valid.query, { serialize: (p) => serializeProduct(p, langs) }));

route(router, BASE, {
  method: 'get', path: '/:id', tag, localized: true, summary: 'Bitta mahsulot', params: intId,
}, async ({ langs, valid: { params } }) => {
  const product = await prisma.product.findFirst({
    where: { id: params.id, ...visibleWhere },
    include: productInclude,
  });
  if (!product) throw notFound('Mahsulot topilmadi');
  return { product: serializeProduct(product, langs) };
});

export default router;
