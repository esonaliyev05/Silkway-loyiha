import { useEffect } from 'react';
import i18n from '../i18n';
import { formatNumber } from '../lib/format';
import { queryClient } from '../lib/queryClient';
import { socket } from '../lib/socket';
import { useAuthStore } from '../store/useAuthStore';
import { useCartStore } from '../store/useCartStore';
import { useDeliveryStore } from '../store/useDeliveryStore';
import { useFavoritesStore } from '../store/useFavoritesStore';
import { useOrderStore } from '../store/useOrderStore';
import { useToastStore } from '../store/useToastStore';

const isSeller = () => useAuthStore.getState().user?.role === 'seller';
const refreshSeller = () => isSeller() && queryClient.invalidateQueries({ queryKey: ['seller'] });
const toast = (message, type) => useToastStore.getState().addToast(message, type, 5000);

/** Foydalanuvchiga tegishli hamma narsani jimgina qayta yuklaydi (til almashganda, uzilishdan keyin) */
const refreshAll = () => {
  // Hali tugamagan birinchi so'rovni invalidate to'xtatmaydi: eski tildagi javob ekranda qolmasin
  queryClient.cancelQueries().then(() => queryClient.invalidateQueries());
  if (!useAuthStore.getState().user) return;
  useCartStore.getState().fetchCart();
  useFavoritesStore.getState().fetchFavorites();
  useOrderStore.getState().fetchOrders();
};

const withStock = (id, stock) => (product) => (product.id === id ? { ...product, stock } : product);

const handlers = {
  // Sotuvchiga faqat o'z mahsulotlari qatorlari keladi (xodimlar uchun alohida CRM bor)
  'order:created': (order) => {
    if (!isSeller()) return;
    refreshSeller();
    toast(i18n.t('realtime.newOrder', { id: order.orderNumber, total: formatNumber(order.total) }), 'success');
  },
  'order:statusUpdated': ({ orderNumber, status }) => {
    queryClient.invalidateQueries({ queryKey: ['track'] });
    refreshSeller();
    const { orders, fetchOrders } = useOrderStore.getState();
    const mine = orders.find((o) => o.orderNumber === orderNumber);
    if (!mine) return;
    if (mine.status !== status) toast(i18n.t('realtime.statusChanged', { id: orderNumber, status: i18n.t(`orderStatus.${status}`) }), 'info');
    fetchOrders();
    // Yetkazilgach sharh yozish ochiladi
    queryClient.invalidateQueries({ queryKey: ['reviews'] });
  },
  'product:stockUpdated': ({ id, stock }) => {
    const update = withStock(id, stock);
    queryClient.setQueriesData({ queryKey: ['products'] }, (data) => data && { ...data, items: data.items.map(update) });
    queryClient.setQueriesData(
      { queryKey: ['catalog'] },
      (data) => data && { ...data, pages: data.pages.map((page) => ({ ...page, items: page.items.map(update) })) }
    );
    queryClient.setQueriesData({ queryKey: ['product'] }, (data) => data && update(data));
    useCartStore.setState((s) => ({ items: s.items.map(update) }));
    useFavoritesStore.setState((s) => ({ items: s.items.map(update) }));
    refreshSeller();
  },
  'seller:updated': async ({ status }) => {
    if (status === 'approved' && !isSeller()) toast(i18n.t('seller.approvedToast'), 'success');
    await useAuthStore.getState().refreshUser();
    queryClient.invalidateQueries({ queryKey: ['seller'] });
  },
};

/** App'da bir marta chaqiriladi */
export const useRealtime = () => {
  const userId = useAuthStore((s) => s.user?.id);
  const isInitializing = useAuthStore((s) => s.isInitializing);

  useEffect(() => {
    let connectedBefore = false;
    const onConnect = () => {
      // Uzilib qolgan paytdagi hodisalar o'tkazib yuborilgan bo'lishi mumkin
      if (connectedBefore) {
        refreshAll();
        useDeliveryStore.getState().fetchDelivery();
      }
      connectedBefore = true;
    };
    socket.on('connect', onConnect);
    Object.entries(handlers).forEach(([event, handler]) => socket.on(event, handler));
    i18n.on('languageChanged', refreshAll);
    return () => {
      socket.off('connect', onConnect);
      Object.entries(handlers).forEach(([event, handler]) => socket.off(event, handler));
      i18n.off('languageChanged', refreshAll);
    };
  }, []);

  // Kirish/chiqishda yangi shaxs bilan qayta ulanadi
  useEffect(() => {
    if (isInitializing) return undefined;
    socket.connect();
    return () => socket.disconnect();
  }, [userId, isInitializing]);
};

/** Kuzatuv sahifasi: buyurtma egasi bo'lmaganlar ham holat o'zgarishini jonli ko'radi */
export const useTrackOrder = (orderNumber) => {
  useEffect(() => {
    if (!orderNumber) return undefined;
    const subscribe = () => socket.emit('track:subscribe', orderNumber);
    if (socket.connected) subscribe();
    socket.on('connect', subscribe);
    return () => {
      socket.off('connect', subscribe);
      if (socket.connected) socket.emit('track:unsubscribe');
    };
  }, [orderNumber]);
};
