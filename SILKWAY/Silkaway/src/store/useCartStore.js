import { create } from 'zustand';
import { cartService } from '../services/shopService';

export const useCartStore = create((set, get) => {
  // So'rovlar navbat bilan ketadi: tez-tez bosilganda javoblar tartibi buzilmaydi
  let queue = Promise.resolve();
  let pending = 0;
  let session = 0;

  const run = (request) => {
    const startedIn = session;
    pending += 1;
    const result = queue.then(async () => {
      if (startedIn !== session) return null;
      try {
        const response = await request();
        // Navbatda yana amal bo'lsa, optimistik holat ustidan eski javob yozilmaydi
        if (startedIn === session && pending === 1) set({ items: response.items });
        return response;
      } catch (error) {
        const fresh = await cartService.get().catch(() => null);
        if (fresh && startedIn === session) set({ items: fresh.items });
        throw error;
      } finally {
        pending -= 1;
      }
    });
    queue = result.catch(() => {});
    return result;
  };

  return {
    items: [],
    isLoading: false,
    error: null,

    fetchCart: async () => {
      set({ isLoading: true, error: null });
      try {
        await run(cartService.get);
      } catch (error) {
        set({ error: error.message });
      } finally {
        set({ isLoading: false });
      }
    },

    /** Chiqish paytida: navbatdagi amallar ham bekor bo'ladi */
    reset: () => {
      session += 1;
      set({ items: [], error: null });
    },

    // Amallar xatoda throw qiladi (error.code: OUT_OF_STOCK, MAX_STOCK, ...)
    addToCart: (productId, quantity = 1, color = '', variant = '') =>
      run(() => cartService.add(productId, quantity, color, variant)),

    removeFromCart: (cartItemId) => {
      set({ items: get().items.filter((item) => item.cartItemId !== cartItemId) });
      return run(() => cartService.remove(cartItemId));
    },

    updateQuantity: (cartItemId, delta) => {
      const item = get().items.find((i) => i.cartItemId === cartItemId);
      if (!item) return Promise.resolve();
      const quantity = item.quantity + delta;
      if (quantity <= 0) return get().removeFromCart(cartItemId);
      set({ items: get().items.map((i) => (i === item ? { ...i, quantity } : i)) });
      return run(() => cartService.setQuantity(cartItemId, quantity));
    },

    clearCart: () => {
      set({ items: [] });
      return run(cartService.clear);
    },

    getCartCount: () => get().items.reduce((sum, item) => sum + item.quantity, 0),
    getSubtotal: () => get().items.reduce((sum, item) => sum + item.price * item.quantity, 0),
  };
});
