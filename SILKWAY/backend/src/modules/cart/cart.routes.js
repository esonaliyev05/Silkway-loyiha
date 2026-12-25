import { Router } from 'express';
import { z } from 'zod';
import { MAX_ITEM_QUANTITY } from '../../lib/constants.js';
import { notFound } from '../../lib/errors.js';
import prisma from '../../lib/prisma.js';
import { route, stringId } from '../../lib/route.js';
import { addToCart, getCart, setQuantity } from './cart.service.js';

const router = Router();
const BASE = '/api/cart';
const common = { auth: 'user', tag: 'Cart' };
const quantity = z.number().int().min(1).max(MAX_ITEM_QUANTITY);

route(router, BASE, { ...common, method: 'get', path: '/', summary: 'Savat' }, ({ user, langs }) => getCart(user.id, langs));

route(router, BASE, {
  ...common, method: 'post', path: '/', status: 201,
  summary: 'Savatga qo‘shish (bir xil rang/variant bitta qatorga birlashadi, qoldiqdan oshmaydi)',
  body: z.object({
    productId: z.number().int().positive(),
    quantity: quantity.default(1),
    color: z.string().max(100).optional(),
    variant: z.string().max(100).optional(),
  }),
}, ({ user, valid, langs }) => addToCart(user.id, valid.body, langs));

route(router, BASE, {
  ...common, method: 'patch', path: '/:id', summary: 'Sonini o‘zgartirish', params: stringId, body: z.object({ quantity }),
}, ({ user, valid, langs }) => setQuantity(user.id, valid.params.id, valid.body.quantity, langs));

route(router, BASE, {
  ...common, method: 'delete', path: '/:id', summary: 'Savatdan olib tashlash', params: stringId,
}, async ({ user, valid, langs }) => {
  const { count } = await prisma.cartItem.deleteMany({ where: { id: valid.params.id, userId: user.id } });
  if (!count) throw notFound('Savatda bunday tovar yo‘q');
  return getCart(user.id, langs);
});

route(router, BASE, { ...common, method: 'delete', path: '/', summary: 'Savatni tozalash' }, async ({ user }) => {
  await prisma.cartItem.deleteMany({ where: { userId: user.id } });
  return { items: [] };
});

export default router;
