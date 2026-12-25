import compression from 'compression';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import { buildOpenApi } from './docs/openapi.js';
import { env } from './lib/env.js';
import { languages } from './lib/i18n.js';
import prisma from './lib/prisma.js';
import { errorHandler, notFoundHandler } from './middlewares/error.js';
import adminRoutes from './modules/admin/admin.routes.js';
import crmRoutes from './modules/admin/crm.routes.js';
import marketRoutes from './modules/admin/market.routes.js';
import authRoutes from './modules/auth/auth.routes.js';
import cartRoutes from './modules/cart/cart.routes.js';
import deliveryRoutes from './modules/delivery/delivery.routes.js';
import languageRoutes from './modules/languages/language.routes.js';
import orderRoutes from './modules/orders/order.routes.js';
import categoryRoutes from './modules/products/category.routes.js';
import productRoutes from './modules/products/product.routes.js';
import reviewRoutes from './modules/reviews/review.routes.js';
import sellerRoutes from './modules/seller/seller.routes.js';
import uploadRoutes, { uploadedFiles } from './modules/uploads/upload.routes.js';
import wishlistRoutes from './modules/wishlist/wishlist.routes.js';

const app = express();
app.set('trust proxy', env.TRUST_PROXY);

app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGIN.split(',').map((o) => o.trim()) }));
app.use(compression());
app.use('/uploads', uploadedFiles);
app.use(express.json({ limit: '1mb' }));

app.use(languages);

app.get('/api/health', async (req, res) => {
  await prisma.$queryRaw`SELECT 1`;
  res.json({ status: 'ok' });
});
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes, reviewRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/languages', languageRoutes);
app.use('/api/delivery', deliveryRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/seller', sellerRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/admin', adminRoutes, crmRoutes, marketRoutes);

const openapi = buildOpenApi();
app.get('/api/docs.json', (req, res) => res.json(openapi));
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openapi));

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
