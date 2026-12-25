import { useEffect } from 'react';
import { RouterProvider } from 'react-router-dom';
import { useRealtime } from './hooks/useRealtime';
import { queryClient } from './lib/queryClient';
import { router } from './router';
import { useAuthStore } from './store/useAuthStore';
import { useCartStore } from './store/useCartStore';
import { useDeliveryStore } from './store/useDeliveryStore';
import { useFavoritesStore } from './store/useFavoritesStore';
import { useOrderStore } from './store/useOrderStore';

function App() {
  useRealtime();
  const userId = useAuthStore((state) => state.user?.id);

  useEffect(() => {
    useAuthStore.getState().init();
    useDeliveryStore.getState().fetchDelivery();
  }, []);

  // Foydalanuvchi almashganda uning savati, sevimlilari va buyurtmalari yuklanadi
  useEffect(() => {
    if (!userId) return undefined;
    useCartStore.getState().fetchCart();
    useFavoritesStore.getState().fetchFavorites();
    useOrderStore.getState().fetchOrders();
    return () => {
      useCartStore.getState().reset();
      useFavoritesStore.getState().reset();
      useOrderStore.getState().reset();
      queryClient.removeQueries({ queryKey: ['seller'] });
    };
  }, [userId]);

  return <RouterProvider router={router} />;
}

export default App;
