import { create } from 'zustand';
import { orderService } from '../services/orderService';

export const DELIVERED = 'Delivered';
export const CANCELLED = 'Cancelled';
/** Yetkazish bosqichlari tartibi bilan (bekor qilish alohida) */
export const ORDER_STAGES = ['New Order', 'Confirmed', 'Packed at Warehouse', 'Out for Delivery', DELIVERED];

export const useOrderStore = create((set, get) => ({
  orders: [],
  isLoading: false,
  error: null,

  fetchOrders: async () => {
    set({ isLoading: true, error: null });
    try {
      set({ orders: await orderService.getMine() });
    } catch (error) {
      set({ error: error.message });
    } finally {
      set({ isLoading: false });
    }
  },

  reset: () => set({ orders: [], error: null }),

  createOrder: async (data) => {
    const order = await orderService.create(data);
    set({ orders: [order, ...get().orders] });
    return order;
  },
}));
