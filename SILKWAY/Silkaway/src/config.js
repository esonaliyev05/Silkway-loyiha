import Constants from 'expo-constants';
import { Platform } from 'react-native';

// Development: telefon Expo'ga ulangan kompyuter manzili (masalan 192.168.1.5) backend uchun ham ishlatiladi
const devHost = Platform.OS === 'web' ? window.location.hostname : Constants.expoConfig?.hostUri?.split(':')[0];

/** Sinov APK'si: server manzilini ilova ichida o'zgartirish mumkin (do'kon uchun build'da yo'q) */
export const IS_PREVIEW = process.env.EXPO_PUBLIC_PREVIEW === '1';

const originOf = (url) => url.replace(/\/api\/?$/, '');
let origin = originOf(process.env.EXPO_PUBLIC_API_URL || `http://${devHost || 'localhost'}:5000/api`);

export const getOrigin = () => origin;
export const setOrigin = (value) => {
  origin = value;
};
export const getApiUrl = () => `${origin}/api`;

/** Bazadagi rasm manzilini ochiladigan havolaga aylantiradi: /uploads/... backenddan olinadi */
export const imageUrl = (value) => {
  const src = value?.trim();
  if (!src) return null;
  if (src.startsWith('//')) return `https:${src}`;
  if (src.startsWith('/')) return origin + src;
  if (/^(https?:|data:image\/|blob:|file:)/i.test(src)) return src;
  return `https://${src}`; // "example.com/a.jpg" kabi, http(s) siz yozilgan
};
