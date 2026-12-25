import http from '../lib/axios';

const filled = (params) => Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v !== undefined));
const get = (path, params = {}) => http.get(path, { params: filled(params) });
const items = async (path) => (await http.get(path)).items;

/** Sahifalangan ro'yxatning barcha sahifalarini yuklaydi */
const fetchAll = async (path, params = {}) => {
  const load = (page) => get(path, { ...params, page, limit: 100 });
  const first = await load(1);
  const rest = await Promise.all(Array.from({ length: Math.max(0, first.totalPages - 1) }, (_, i) => load(i + 2)));
  return [first, ...rest].flatMap((page) => page.items);
};

export const authService = {
  login: (phone, password) => http.post('/auth/login', { phone, password }),
  me: () => http.get('/auth/me'),
};

export const adminService = {
  getDashboard: () => http.get('/admin/dashboard'),
  getStats: (days) => get('/admin/stats', { days }),

  getProducts: () => fetchAll('/admin/products', { sortBy: 'new' }),
  createProduct: (data) => http.post('/admin/products', data),
  updateProduct: (id, data) => http.put(`/admin/products/${id}`, data),
  deleteProduct: (id) => http.delete(`/admin/products/${id}`),
  updateStock: (id, change) => http.patch(`/admin/products/${id}/stock`, change),
  getStockMovements: (params) => get('/admin/stock-movements', params),

  getCategories: () => items('/admin/categories'),
  createCategory: (data) => http.post('/admin/categories', data),
  updateCategory: (id, data) => http.put(`/admin/categories/${id}`, data),
  deleteCategory: (id) => http.delete(`/admin/categories/${id}`),

  getWarehouses: () => items('/admin/warehouses'),
  createWarehouse: (data) => http.post('/admin/warehouses', data),
  updateWarehouse: (id, data) => http.put(`/admin/warehouses/${id}`, data),

  getOrders: (params) => get('/admin/orders', params),
  updateOrder: (orderNumber, data) => http.patch(`/admin/orders/${orderNumber}/status`, data),

  getCouriers: () => items('/admin/couriers'),
  createCourier: (data) => http.post('/admin/couriers', data),
  updateCourier: (id, data) => http.put(`/admin/couriers/${id}`, data),

  getCustomers: () => fetchAll('/admin/customers'),
  updateCustomer: (id, data) => http.put(`/admin/customers/${id}`, data),
  getSellers: () => items('/admin/sellers'),
  getLanguages: () => http.get('/admin/languages'),
  getRegions: async () => (await http.get('/delivery')).regions,

  // Faqat boss
  createSeller: (data) => http.post('/admin/sellers', data),
  updateSeller: (id, data) => http.put(`/admin/sellers/${id}`, data),
  createLanguage: (data) => http.post('/admin/languages', data),
  updateLanguage: (code, data) => http.put(`/admin/languages/${code}`, data),
  getDelivery: () => http.get('/admin/delivery'),
  updateDelivery: (data) => http.put('/admin/delivery', data),
  getFinance: (range) => get('/admin/finance', range),
  getManagers: () => items('/admin/managers'),
  createManager: (data) => http.post('/admin/managers', data),
  updateManager: (id, data) => http.put(`/admin/managers/${id}`, data),
  getActivity: (params) => get('/admin/activity', params),
  getTelegram: () => http.get('/admin/telegram'),
  updateTelegram: (data) => http.put('/admin/telegram', data),
  testTelegram: () => http.post('/admin/telegram/test'),
};
