import prisma from '../../lib/prisma.js';
import { route } from '../../lib/route.js';

/**
 * /api/admin endpointlari uchun yordamchi. Odatda menejer va boss kiradi, auth: 'boss' faqat boss.
 * activity(req, natija) berilsa, muvaffaqiyatli amal xodim tarixiga yoziladi.
 */
export const staffRouter = (router) => (method, path, summary, { activity, ...spec }, handler) =>
  route(router, '/api/admin', { method, path, summary, auth: 'staff', tag: 'Admin', ...spec }, async (req) => {
    const result = await handler(req);
    if (activity) {
      // Amal bajarilib bo'lgan: jurnal xatosi uni "muvaffaqiyatsiz" qilib ko'rsatmasin
      await prisma.staffActivity
        .create({ data: { userId: req.user.id, action: activity(req, result).slice(0, 500) } })
        .catch((error) => console.error('Xodim amali jurnalga yozilmadi:', error.message));
    }
    return result;
  });
