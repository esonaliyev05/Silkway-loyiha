import { ApiError } from '../../lib/errors.js';
import prisma from '../../lib/prisma.js';

export const getDelivery = async (tx = prisma) => {
  const [config, rules] = await Promise.all([
    tx.deliveryConfig.findUnique({ where: { id: 1 } }),
    tx.deliveryRule.findMany({ orderBy: { region: 'asc' } }),
  ]);
  if (!config) throw new ApiError(503, 'NOT_CONFIGURED', 'Yetkazish sozlanmagan: npm run db:seed ni bajaring');
  return { config, rules };
};

/** rules berilsa, ro'yxat to'liq almashtiriladi */
export const updateDelivery = async ({ rules, ...config }) => {
  await prisma.$transaction(async (tx) => {
    await tx.deliveryConfig.update({ where: { id: 1 }, data: config });
    if (!rules) return;
    await tx.deliveryRule.deleteMany();
    await tx.deliveryRule.createMany({ data: rules });
  });
  return getDelivery();
};
