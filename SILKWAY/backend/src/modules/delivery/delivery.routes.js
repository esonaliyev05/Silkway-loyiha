import { Router } from 'express';
import { REGIONS } from '../../lib/constants.js';
import prisma from '../../lib/prisma.js';
import { route } from '../../lib/route.js';
import { serializeDelivery } from '../../lib/serializers.js';
import { getDelivery } from './delivery.service.js';

const router = Router();

route(router, '/api/delivery', {
  method: 'get', path: '/', tag: 'Delivery', summary: 'Yetkazish tariflari va viloyatlar',
}, async () => ({ ...serializeDelivery(await getDelivery()), regions: REGIONS }));

route(router, '/api/delivery', {
  method: 'get', path: '/warehouses', tag: 'Delivery', summary: 'Faol omborlar',
}, async () => ({
  items: await prisma.warehouse.findMany({
    where: { isActive: true }, orderBy: { createdAt: 'asc' }, select: { id: true, name: true, city: true, address: true },
  }),
}));

export default router;
