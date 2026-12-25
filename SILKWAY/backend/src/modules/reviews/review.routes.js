import { Router } from 'express';
import { z } from 'zod';
import { DELIVERED } from '../../lib/constants.js';
import { ApiError, notFound } from '../../lib/errors.js';
import prisma from '../../lib/prisma.js';
import { intId, page, paginated, route } from '../../lib/route.js';
import { maskName, visibleWhere } from '../../lib/serializers.js';

const router = Router();
const BASE = '/api/products';
const tag = 'Reviews';

const serializeReview = ({ id, rating, text, createdAt, user }) => ({ id, rating, text, createdAt, author: maskName(user.name) });
const withUser = { user: { select: { name: true } } };

/** Sharh huquqi: mahsulot shu foydalanuvchiga yetkazilgan va o'zining tovari emas */
const canReview = async (userId, product) =>
  product.sellerId !== userId &&
  Boolean(await prisma.orderItem.findFirst({ where: { productId: product.id, order: { userId, status: DELIVERED } } }));

const findProduct = async (id) => {
  const product = await prisma.product.findFirst({ where: { id, ...visibleWhere } });
  if (!product) throw notFound('Mahsulot topilmadi');
  return product;
};

route(router, BASE, {
  method: 'get', path: '/:id/reviews', auth: 'optional', tag,
  summary: 'Sharhlar, baholar taqsimoti va joriy foydalanuvchi yoza oladimi', params: intId, query: z.object(page),
}, async ({ user, valid: { params, query } }) => {
  const product = await findProduct(params.id);
  const where = { productId: product.id };
  const [reviews, total, groups, mine, allowed] = await Promise.all([
    prisma.review.findMany({
      where, include: withUser, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], skip: (query.page - 1) * query.limit, take: query.limit,
    }),
    prisma.review.count({ where }),
    prisma.review.groupBy({ by: ['rating'], where, _count: true }),
    user ? prisma.review.findUnique({ where: { productId_userId: { productId: product.id, userId: user.id } }, include: withUser }) : null,
    user ? canReview(user.id, product) : false,
  ]);
  return {
    ...paginated(reviews.map(serializeReview), total, query),
    rating: product.rating,
    breakdown: Object.fromEntries([5, 4, 3, 2, 1].map((n) => [n, groups.find((g) => g.rating === n)?._count ?? 0])),
    canReview: allowed,
    mine: mine && serializeReview(mine),
  };
});

route(router, BASE, {
  method: 'post', path: '/:id/reviews', auth: 'user', tag,
  summary: 'Sharh qoldirish yoki o‘zinikini yangilash (faqat mahsulot yetkazilgan xaridor)', params: intId,
  body: z.object({ rating: z.number().int().min(1).max(5), text: z.string().trim().max(2000).default('') }),
}, async ({ user, valid: { params, body } }) => {
  const product = await findProduct(params.id);
  if (!(await canReview(user.id, product))) {
    throw new ApiError(403, 'NOT_PURCHASED', 'Sharhni faqat shu mahsulotni olgan xaridor yozadi');
  }
  const key = { productId: product.id, userId: user.id };
  return prisma.$transaction(async (tx) => {
    // Bir vaqtda kelgan sharhlar o'rtachani buzmasin
    await tx.$queryRaw`SELECT id FROM "Product" WHERE id = ${product.id} FOR UPDATE`;
    const review = await tx.review.upsert({
      where: { productId_userId: key }, update: body, create: { ...key, ...body }, include: withUser,
    });
    const { _avg, _count } = await tx.review.aggregate({ where: { productId: product.id }, _avg: { rating: true }, _count: true });
    const rating = Math.round(_avg.rating * 10) / 10;
    await tx.product.update({ where: { id: product.id }, data: { rating, reviewsCount: _count } });
    return { review: serializeReview(review), rating, reviewsCount: _count };
  });
});

export default router;
