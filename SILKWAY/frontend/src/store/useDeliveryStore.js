import { create } from 'zustand';
import { deliveryService } from '../services/shopService';

/** Yetkazish tariflari (yakuniy hisob baribir serverda: backend/src/modules/orders/order.service.js) */
export const useDeliveryStore = create((set, get) => ({
  // null: serverdan hali kelmagan
  config: null,

  fetchDelivery: async () => {
    try {
      set({ config: await deliveryService.get() });
    } catch (error) {
      console.error('Yetkazish tariflari yuklanmadi:', error.message);
    }
  },

  /** region berilmasa (savat) umumiy tarif ko'rsatiladi */
  getShipping: (subtotal, deliveryType = 'courier', region) => {
    const { config } = get();
    if (!config) return { isReady: false, deliveryFee: 0, isFree: false, isFreeByThreshold: false, remainingForFree: 0, progress: 0 };
    const rule = config.rules.find((r) => r.region === region);
    const threshold = rule?.freeFrom ?? config.freeFrom;
    const isFreeByThreshold = subtotal >= threshold;
    const isFree = isFreeByThreshold || deliveryType === 'pickup';
    return {
      isReady: true,
      deliveryFee: isFree ? 0 : rule?.fee ?? config.baseFee,
      isFree,
      isFreeByThreshold,
      remainingForFree: Math.max(0, threshold - subtotal),
      progress: threshold ? Math.min(100, Math.round((subtotal / threshold) * 100)) : 100,
    };
  },
}));
