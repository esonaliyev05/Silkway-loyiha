import { Router } from 'express';
import { localize } from '../../lib/i18n.js';
import prisma from '../../lib/prisma.js';
import { visibleWhere } from '../../lib/serializers.js';
import { route } from '../../lib/route.js';

const router = Router();

export const listCategories = async (where = {}, products = {}) => {
  const [categories, subs] = await Promise.all([
    prisma.category.findMany({ where, orderBy: { createdAt: 'asc' }, include: { _count: { select: { products: { where: products } } } } }),
    prisma.product.groupBy({ by: ['categoryId', 'subCategory'], where: products, _count: true }),
  ]);
  return {
    items: categories.map(({ _count, createdAt, ...category }) => ({
      ...category,
      productsCount: _count.products,
      subCategories: subs
        .filter((s) => s.categoryId === category.id && s.subCategory)
        .map((s) => ({ slug: s.subCategory, productsCount: s._count })),
    })),
  };
};

route(router, '/api/categories', {
  method: 'get', path: '/', tag: 'Products', localized: true, summary: 'Faol toifalar va mahsulotlar soni',
}, async ({ langs }) => {
  const { items } = await listCategories({ active: true }, visibleWhere);
  return {
    items: items.map(({ translations, ...c }) => ({ ...c, name: localize(translations, 'name', c.name, langs) })),
  };
});

export default router;
