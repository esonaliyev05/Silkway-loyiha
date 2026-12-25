import http from '../lib/axios';

export const sellerService = {
  /** Ariza berilmagan bo'lsa null */
  getProfile: async () => (await http.get('/seller/me')).seller,
  apply: (data) => http.post('/seller/apply', data),
  getDashboard: () => http.get('/seller/dashboard'),
  getProducts: (params) => http.get('/seller/products', { params: { sortBy: 'new', ...params } }),
  createProduct: (data) => http.post('/seller/products', data),
  updateProduct: (id, data) => http.put(`/seller/products/${id}`, data),
  updateStock: (id, change) => http.patch(`/seller/products/${id}/stock`, change),
  deleteProduct: (id) => http.delete(`/seller/products/${id}`),
  getOrders: (params) => http.get('/seller/orders', { params }),
};
