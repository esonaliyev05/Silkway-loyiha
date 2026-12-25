import http from '../lib/axios';

export const cartService = {
  get: () => http.get('/cart'),
  add: (productId, quantity, color, variant) =>
    http.post('/cart', { productId, quantity, color: color || undefined, variant: variant || undefined }),
  setQuantity: (id, quantity) => http.patch(`/cart/${id}`, { quantity }),
  remove: (id) => http.delete(`/cart/${id}`),
  clear: () => http.delete('/cart'),
};

export const wishlistService = {
  get: () => http.get('/wishlist'),
  toggle: (productId) => http.post('/wishlist/toggle', { productId }),
  clear: () => http.delete('/wishlist'),
};

export const languageService = {
  getAll: async () => (await http.get('/languages')).items,
};

export const deliveryService = {
  /** -> { baseFee, freeFrom, rules: [{ region, fee, freeFrom }], regions } */
  get: () => http.get('/delivery'),
  getWarehouses: async () => (await http.get('/delivery/warehouses')).items,
};
