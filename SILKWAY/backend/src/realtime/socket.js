import { Server } from 'socket.io';
import { env } from '../lib/env.js';
import { isStaff, LOW_STOCK_THRESHOLD } from '../lib/constants.js';
import { on } from '../lib/events.js';
import { serializeSeller, serializeSellerOrder, serializeStaffOrder } from '../lib/serializers.js';
import { userFromToken } from '../middlewares/auth.js';

const STAFF = 'staff';
const userRoom = (id) => `user:${id}`;
const trackRoom = (orderNumber) => `track:${orderNumber}`;

/**
 * Serverdan keladigan hodisalar:
 *   order:created         xodimlarga        to'liq buyurtma; sotuvchiga faqat o'z qatorlari
 *   order:statusUpdated   egasi, sotuvchilari, xodimlar va shu raqamni kuzatayotganlarga
 *   product:stockUpdated  hammaga           { id, stock }
 *   seller:updated        sotuvchining o'ziga  do'kon holati
 *   seller:applied        xodimlarga        yangi do'kon arizasi { id, shopName }
 *   stock:low             xodimlarga        qoldiq kamaydi { id, name, stock }
 * Mijozdan: track:subscribe (orderNumber), track:unsubscribe
 */
export const attachSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: { origin: env.CORS_ORIGIN.split(',').map((o) => o.trim()) },
    maxHttpBufferSize: 10_000,
    serveClient: false,
  });

  io.use(async (socket, next) => {
    const { token } = socket.handshake.auth;
    // Yaroqsiz token bilan ham mehmon sifatida ulanadi: qoldiq hammaga ochiq
    if (typeof token === 'string' && token) {
      socket.data.user = await userFromToken(token).catch(() => null);
    }
    next();
  });

  io.on('connection', (socket) => {
    const { user } = socket.data;
    if (user) socket.join(userRoom(user.id));
    if (isStaff(user)) socket.join(STAFF);

    const leaveTracking = () => {
      for (const room of socket.rooms) if (room.startsWith('track:')) socket.leave(room);
    };
    socket.on('track:unsubscribe', leaveTracking);
    socket.on('track:subscribe', (orderNumber) => {
      leaveTracking();
      if (typeof orderNumber === 'string' && /^SW-\d{1,12}$/.test(orderNumber)) socket.join(trackRoom(orderNumber));
    });
  });

  const sellersOf = (order) => [...new Set(order.items.map((i) => i.sellerId).filter(Boolean))];

  const unsubscribe = [
    on('order.created', (order) => {
      io.to(STAFF).emit('order:created', serializeStaffOrder(order));
      for (const id of sellersOf(order)) io.to(userRoom(id)).emit('order:created', serializeSellerOrder(order, id));
    }),
    on('order.updated', ({ order }) => {
      // Kuzatuv xonasi ochiq, shuning uchun faqat ommaviy kuzatuvda ko'rinadigan maydonlar
      const { orderNumber, status, trackingCode } = order;
      io.to([STAFF, userRoom(order.userId), trackRoom(orderNumber), ...sellersOf(order).map(userRoom)]).emit('order:statusUpdated', {
        orderNumber, status, trackingCode,
      });
    }),
    on('stock.changed', (changes) => {
      for (const { id, name, stock, before } of changes) {
        io.emit('product:stockUpdated', { id, stock });
        // Faqat chegaradan o'tgan paytda bir marta, har sotuvda emas
        if (before > LOW_STOCK_THRESHOLD && stock <= LOW_STOCK_THRESHOLD) io.to(STAFF).emit('stock:low', { id, name, stock });
      }
    }),
    on('seller.updated', (profile) => io.to(userRoom(profile.userId)).emit('seller:updated', serializeSeller(profile))),
    on('seller.applied', ({ userId, shopName }) => io.to(STAFF).emit('seller:applied', { id: userId, shopName })),
    on('user.sessionsRevoked', (userId) => io.in(userRoom(userId)).disconnectSockets(true)),
  ];
  io.engine.on('close', () => unsubscribe.forEach((off) => off()));
  return io;
};
