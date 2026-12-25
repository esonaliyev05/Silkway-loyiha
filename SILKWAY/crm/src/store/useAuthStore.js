import { create } from 'zustand';
import { setUnauthorizedHandler } from '../lib/axios';
import { queryClient } from '../lib/queryClient';
import { isStaff } from '../lib/roles';
import { clearToken, getToken, setToken } from '../lib/token';
import { authService } from '../services/adminService';

const signedOut = { user: null, initError: null };

export const useAuthStore = create((set) => {
  const logout = () => {
    clearToken();
    // Keyingi xodim oldingisining ma'lumotini ko'rmasin
    queryClient.clear();
    set(signedOut);
  };
  return {
    ...signedOut,
    // Token bor, lekin foydalanuvchi hali serverdan olinmagan
    isInitializing: !!getToken(),

    init: async () => {
      if (!getToken()) return;
      set({ isInitializing: true, initError: null });
      try {
        const { user } = await authService.me();
        if (isStaff(user)) set({ user });
        else logout();
      } catch (error) {
        // Token yaroqsiz bo'lsa axios uni o'chirgan; server javob bermasa token saqlanadi
        if (getToken()) set({ initError: error.message });
      } finally {
        set({ isInitializing: false });
      }
    },

    /** Xatoda throw qiladi. Mijoz va sotuvchi tokeni umuman saqlanmaydi (ruxsatni baribir server tekshiradi) */
    login: async (phone, password, remember) => {
      const { token, user } = await authService.login(phone, password);
      if (!isStaff(user)) throw new Error('CRM faqat menejer va boss uchun. Mijoz va sotuvchilar saytdan kiradi');
      setToken(token, remember);
      set({ user, initError: null });
    },

    logout,
  };
});

setUnauthorizedHandler(() => useAuthStore.getState().logout());
