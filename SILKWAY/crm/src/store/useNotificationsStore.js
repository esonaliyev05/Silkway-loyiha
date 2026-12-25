import { create } from 'zustand';

const LIMIT = 30;

/** Shu sessiyada jonli kelgan bildirishnomalar. Bajarilmagan ishlar soni esa bazadan olinadi (dashboard) */
export const useNotificationsStore = create((set) => ({
  items: [],
  unseen: 0,
  push: (item) =>
    set((s) => ({ items: [{ ...item, key: crypto.getRandomValues(new Uint32Array(1))[0], at: new Date() }, ...s.items].slice(0, LIMIT), unseen: s.unseen + 1 })),
  markSeen: () => set({ unseen: 0 }),
  reset: () => set({ items: [], unseen: 0 }),
}));
