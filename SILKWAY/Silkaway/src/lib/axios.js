import axios from 'axios';
import { getApiUrl, IS_PREVIEW } from '../config';
import i18n from '../i18n';
import { clearToken, getToken } from './token';

const http = axios.create({
  // Sinov APK'sida manzil ko'pincha eskirgan bo'ladi: xato va "Server manzili" tugmasi tezroq chiqsin
  timeout: IS_PREVIEW ? 8000 : 15000,
});

let onUnauthorized = () => {};
/** Sessiya tugaganda chaqiriladi (useAuthStore ro'yxatdan o'tkazadi) */
export const setUnauthorizedHandler = (handler) => {
  onUnauthorized = handler;
};

http.interceptors.request.use((config) => {
  config.baseURL = getApiUrl();
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  // Mahsulot, toifa va savat matnlari shu tilda qaytadi
  config.headers['Accept-Language'] = i18n.language || 'uz';
  return config;
});

/** Barcha xatolar bir xil ko'rinishda: message (tarjima qilingan), code, status, details */
const toApiError = (error) => {
  const data = error.response?.data;
  const code = data?.code || (error.response ? 'INTERNAL_ERROR' : 'NETWORK_ERROR');
  const result = new Error(i18n.t(`errors.${code}`, { defaultValue: data?.message || i18n.t('common.error') }));
  return Object.assign(result, { code, status: error.response?.status, details: data?.details, isTimeout: error.code === 'ECONNABORTED' });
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
