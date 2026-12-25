import { useEffect } from 'react';
import { queryClient } from '../lib/queryClient';
import { socket } from '../lib/socket';
import { money } from '../lib/ui';
import { useNewOrdersStore } from '../store/useNewOrdersStore';
import { useNotificationsStore } from '../store/useNotificationsStore';
import { useToastStore } from '../store/useToastStore';

const toast = (message, type) => useToastStore.getState().addToast(message, type, 6000);
const notify = (item) => useNotificationsStore.getState().push(item);
const refresh = () => queryClient.invalidateQueries();

const handlers = {
  'order:created': (order) => {
    useNewOrdersStore.getState().increment();
    const text = `${order.recipient} — ${money(order.total)}`;
    notify({ kind: 'order', to: '/orders', state: { search: order.orderNumber }, title: `Yangi buyurtma ${order.orderNumber}`, text });
    toast(`Yangi buyurtma ${order.orderNumber} — ${money(order.total)}`, 'success');
    refresh();
  },
  'seller:applied': ({ shopName }) => {
    notify({ kind: 'seller', to: '/sellers', title: 'Yangi sotuvchi arizasi', text: shopName });
    toast(`Yangi sotuvchi arizasi: ${shopName}`, 'info');
    refresh();
  },
  'stock:low': ({ name, stock }) =>
    notify({ kind: 'stock', to: '/warehouses', title: stock ? `${stock} dona qoldi` : 'Tovar tugadi', text: name }),
  'order:statusUpdated': refresh,
  'product:stockUpdated': refresh,
};

/** Xodim kirgandan keyin bir marta ulanadi */
export const useRealtime = () => {
  useEffect(() => {
    let connectedBefore = false;
    const onConnect = () => {
      // Uzilib qolgan paytdagi hodisalar o'tkazib yuborilgan bo'lishi mumkin
      if (connectedBefore) refresh();
      connectedBefore = true;
    };
    socket.on('connect', onConnect);
    Object.entries(handlers).forEach(([event, handler]) => socket.on(event, handler));
    socket.connect();
    return () => {
      socket.off('connect', onConnect);
      Object.entries(handlers).forEach(([event, handler]) => socket.off(event, handler));
      socket.disconnect();
      useNewOrdersStore.getState().reset();
      useNotificationsStore.getState().reset();
    };
  }, []);
};
