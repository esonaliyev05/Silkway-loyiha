import { storage } from './storage';

const KEY = 'silkway_token';
// So'rovlar tokenni kutmasdan olishi uchun xotirada ham turadi
let token = null;

export const loadToken = async () => {
  token = await storage.get(KEY).catch(() => null);
  return token;
};

export const getToken = () => token;

export const setToken = (value) => {
  token = value;
  storage.set(KEY, value).catch((error) => console.warn('Token saqlanmadi:', error.message));
};

export const clearToken = () => {
  token = null;
  storage.remove(KEY).catch(() => {});
};
