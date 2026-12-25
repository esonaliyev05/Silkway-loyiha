import { create } from 'zustand';
import { wishlistService } from '../services/shopService';

export const useFavoritesStore = create((set, get) => ({
  items: [],
  isLoading: false,
  error: null,

  fetchFavorites: async () => {
    set({ isLoading: true, error: null });
    try {
      set({ items: (await wishlistService.get()).items });
    } catch (error) {
      set({ error: error.message });
    } finally {
      set({ isLoading: false });
    }
  },

  reset: () => set({ items: [], error: null }),

  /** true — qo'shildi, false — olib tashlandi */
  toggleFavorite: async (productId) => {
    const { added, items } = await wishlistService.toggle(productId);
    set({ items });
    return added;
  },

  clearFavorites: async () => set({ items: (await wishlistService.clear()).items }),

  isFavorite: (id) => get().items.some((p) => p.id === id),
}));
