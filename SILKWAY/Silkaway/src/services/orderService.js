import http from '../lib/axios';
import { formatDate } from '../lib/format';

/** API buyurtmasini sahifalar kutadigan ko'rinishga keltiradi (id = SW-10001) */
export const normalizeOrder = (order) => ({
  ...order,
  id: order.orderNumber,
  date: formatDate(order.createdAt),
  trackingCode: order.trackingCode || '',
  address: [order.region, order.city, order.address].filter(Boolean).join(', '),
  items: (order.items || []).map((item) => ({ ...item, id: item.productId })),
});

export const orderService = {
  create: async (data) => normalizeOrder((await http.post('/orders', data)).order),
  getMine: async () => (await http.get('/orders/my')).items.map(normalizeOrder),
  track: async (code) => normalizeOrder((await http.get(`/orders/track/${encodeURIComponent(code)}`)).order),
};
