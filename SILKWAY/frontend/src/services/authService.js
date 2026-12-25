import http from '../lib/axios';

export const authService = {
  login: (phone, password) => http.post('/auth/login', { phone, password }),
  register: ({ firstName, lastName, phone, password }) =>
    http.post('/auth/register', { name: `${firstName} ${lastName}`.trim(), phone, password }),
  me: () => http.get('/auth/me'),
  updateProfile: (data) => http.put('/auth/profile', data),
  changePassword: (currentPassword, newPassword) =>
    http.put('/auth/password', { currentPassword, newPassword }),
  addAddress: (data) => http.post('/auth/addresses', data),
  setDefaultAddress: (id) => http.patch(`/auth/addresses/${id}/default`),
  deleteAddress: (id) => http.delete(`/auth/addresses/${id}`),
};
