// "Eslab qolish" yoqilgan bo'lsa localStorage, aks holda faqat shu tab uchun sessionStorage
const KEY = 'silkway_crm_token';

export const getToken = () => localStorage.getItem(KEY) || sessionStorage.getItem(KEY);

export const clearToken = () => {
  localStorage.removeItem(KEY);
  sessionStorage.removeItem(KEY);
};

export const setToken = (token, remember = !sessionStorage.getItem(KEY)) => {
  clearToken();
  (remember ? localStorage : sessionStorage).setItem(KEY, token);
};
