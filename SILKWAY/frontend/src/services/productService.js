import http from '../lib/axios';

/** Bo'sh va "hammasi" ma'nosidagi filtrlar serverga yuborilmaydi */
const cleanParams = (params) =>
  Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== '' && value !== null && value !== undefined && value !== false && value !== 'Barchasi'
    )
  );

export const productService = {
  /** -> { items, total, page, limit, totalPages } */
  getProducts: (filters = {}) => http.get('/products', { params: cleanParams(filters) }),
  getProductById: async (id) => (await http.get(`/products/${encodeURIComponent(id)}`)).product,
  /** -> { items, total, rating, breakdown, canReview, mine } */
  getReviews: (id, page) => http.get(`/products/${id}/reviews`, { params: { page, limit: 10 } }),
  saveReview: (id, data) => http.post(`/products/${id}/reviews`, data),
  getCategories: async () => (await http.get('/categories')).items,
};
