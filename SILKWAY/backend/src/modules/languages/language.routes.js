import { Router } from 'express';
import prisma from '../../lib/prisma.js';
import { route } from '../../lib/route.js';

const router = Router();

export const languageOrder = [{ sortOrder: 'asc' }, { createdAt: 'asc' }];

route(router, '/api/languages', {
  method: 'get', path: '/', tag: 'Languages', summary: 'Faol tillar',
}, async () => ({
  items: await prisma.language.findMany({
    where: { isActive: true },
    orderBy: languageOrder,
    select: { code: true, name: true, flag: true },
  }),
}));

export default router;
