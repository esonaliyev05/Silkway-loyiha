import { create } from 'zustand';
import { setUnauthorizedHandler } from '../lib/axios';
import { clearToken, getToken, setToken } from '../lib/token';
import { authService } from '../services/authService';

const signedOut = {
  user: null,
  isAuthenticated: false,
  addresses: [],
  notifications: {},
  initError: null,
};

const signedIn = ({ addresses, notificationPrefs, ...user }) => ({
  user,
  isAuthenticated: true,
  addresses: addresses || [],
  notifications: notificationPrefs || {},
  initError: null,
});

export const useAuthStore = create((set) => {
  const authenticate = async (request, remember) => {
    set({ isLoading: true });
    try {
      const { token, user } = await request();
      setToken(token, remember);
      set(signedIn(user));
      return { success: true, user };
    } catch (error) {
      return { success: false, error: error.message };
    } finally {
      set({ isLoading: false });
    }
  };

  return {
    ...signedOut,
    isLoading: false,
    // Token bor, lekin foydalanuvchi hali serverdan olinmagan
    isInitializing: !!getToken(),

    init: async () => {
      if (!getToken()) {
        set({ isInitializing: false });
        return;
      }
      set({ isInitializing: true, initError: null });
      try {
        const { user } = await authService.me();
        set(signedIn(user));
      } catch (error) {
        // Token yaroqsiz bo'lsa axios uni o'chirgan; server javob bermasa token saqlanadi
        if (getToken()) set({ initError: error.message });
      } finally {
        set({ isInitializing: false });
      }
    },

    /** Rol serverda o'zgarganda (masalan, sotuvchi tasdiqlanganda) sahifani uzmasdan yangilaydi */
    refreshUser: async () => {
      try {
        set(signedIn((await authService.me()).user));
      } catch (error) {
        console.error('Profil yangilanmadi:', error.message);
      }
    },

    login: (phone, password, remember = true) =>
      authenticate(() => authService.login(phone, password), remember),
    register: (data) => authenticate(() => authService.register(data), true),

    logout: () => {
      clearToken();
      set(signedOut);
    },

    // Quyidagi amallar xatoda Error qaytaradi (throw), sahifa toast ko'rsatadi
    updateProfile: async (data) => set(signedIn((await authService.updateProfile(data)).user)),
    setNotifications: async (notificationPrefs) =>
      set(signedIn((await authService.updateProfile({ notificationPrefs })).user)),
    changePassword: async (current, next) => setToken((await authService.changePassword(current, next)).token),
    addAddress: async (data) => set(await authService.addAddress(data)),
    setDefaultAddress: async (id) => set(await authService.setDefaultAddress(id)),
    deleteAddress: async (id) => set(await authService.deleteAddress(id)),
  };
});

setUnauthorizedHandler(() => useAuthStore.setState(signedOut));
