import { create } from 'zustand';

/** Admin hali ko'rmagan yangi buyurtmalar soni (belgi uchun) */
export const useNewOrdersStore = create((set) => ({
  count: 0,
  increment: () => set((s) => ({ count: s.count + 1 })),
  reset: () => set({ count: 0 }),
}));
