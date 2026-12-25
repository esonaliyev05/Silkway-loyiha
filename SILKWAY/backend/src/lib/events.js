import { EventEmitter } from 'node:events';

/**
 * Ichki hodisalar shinasi. Xizmatlar faqat tranzaksiya yakunlangandan keyin emit qiladi,
 * WebSocket va Telegram esa shu yerdan eshitadi.
 *
 *   order.created   (order)
 *   order.updated   ({ order, source })        source: 'admin' | 'telegram'
 *   stock.changed   ([{ id, name, stock, before }])
 *   seller.updated  (sellerProfile)
 *   seller.applied  (sellerProfile)
 *   user.sessionsRevoked(userId)
 */
const bus = new EventEmitter();

export const emit = (event, payload) => bus.emit(event, payload);

/** Tinglovchidagi xato asosiy so'rovga ta'sir qilmaydi */
export const on = (event, handler) => {
  const safe = async (payload) => {
    try {
      await handler(payload);
    } catch (error) {
      console.error(`"${event}" hodisasini qayta ishlashda xato:`, error.message);
    }
  };
  bus.on(event, safe);
  return () => bus.off(event, safe);
};
