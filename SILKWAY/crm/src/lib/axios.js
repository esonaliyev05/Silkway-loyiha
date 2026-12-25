import axios from 'axios';
import { clearToken, getToken } from './token';

const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  timeout: 15000,
  headers: { 'Accept-Language': 'uz' },
});

let onUnauthorized = () => {};
/** Sessiya tugaganda chaqiriladi (useAuthStore ro'yxatdan o'tkazadi) */
export const setUnauthorizedHandler = (handler) => {
  onUnauthorized = handler;
};

http.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/** Barcha xatolar bir xil ko'rinishda: message (o'zbekcha), code, status, details */
const toApiError = ({ response }) => {
  const data = response?.data;
  const message = data?.message || (response ? 'Serverda xatolik yuz berdi' : 'Server bilan aloqa yo‘q. Backend ishlayotganini tekshiring');
  return Object.assign(new Error(message), {
    code: data?.code ?? (response ? 'INTERNAL_ERROR' : 'NETWORK_ERROR'), status: response?.status, details: data?.details,
  });
};

http.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const sentToken = error.config?.headers?.Authorization;
    // Eski so'rovning kechikkan 401 javobi yangi sessiyani o'chirib yubormasin
    if (error.response?.data?.code === 'UNAUTHORIZED' && sentToken === `Bearer ${getToken()}`) {
      clearToken();
      onUnauthorized();
    }
    return Promise.reject(toApiError(error));
  }
);

export default http;
