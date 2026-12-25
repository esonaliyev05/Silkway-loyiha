import { Router } from 'express';
import { z } from 'zod';
import { notFound } from '../../lib/errors.js';
import prisma from '../../lib/prisma.js';
import { route } from '../../lib/route.js';
import { productInclude, serializeProduct, visibleWhere } from '../../lib/serializers.js';

const router = Router();
const BASE = '/api/wishlist';
const common = { auth: 'user', tag: 'Wishlist' };

const list = async (userId, langs) => {
  const rows = await prisma.wishlistItem.findMany({
    where: { userId, product: visibleWhere },
    include: { product: { include: productInclude } },
    orderBy: { createdAt: 'asc' },
  });
  return { items: rows.map((r) => serializeProduct(r.product, langs)) };
};

route(router, BASE, { ...common, method: 'get', path: '/', summary: 'Saralangan mahsulotlar' }, ({ user, langs }) => list(user.id, langs));

route(router, BASE, {
  ...common, method: 'post', path: '/toggle', summary: 'Qo‘shish yoki olib tashlash',
  body: z.object({ productId: z.number().int().positive() }),
}, async ({ user, langs, valid: { body } }) => {
  const key = { userId: user.id, productId: body.productId };
  const { count } = await prisma.wishlistItem.deleteMany({ where: key });
  if (!count) {
    if (!(await prisma.product.findFirst({ where: { id: body.productId, ...visibleWhere } }))) throw notFound('Mahsulot topilmadi');
    await prisma.wishlistItem.upsert({ where: { userId_productId: key }, update: {}, create: key });
  }
  return { added: !count, ...(await list(user.id, langs)) };
});

route(router, BASE, { ...common, method: 'delete', path: '/', summary: 'Ro‘yxatni tozalash' }, async ({ user }) => {
  await prisma.wishlistItem.deleteMany({ where: { userId: user.id } });
  return { items: [] };
});

export default router;
