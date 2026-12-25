import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { useCartStore } from '../store/useCartStore';
import { useFavoritesStore } from '../store/useFavoritesStore';
import { useToastStore } from '../store/useToastStore';

const shortName = (product) => `"${product.name.slice(0, 26)}${product.name.length > 26 ? '...' : ''}"`;

/** Savat va sevimlilar serverda, shuning uchun mehmon login sahifasiga yuboriladi */
export const useShopActions = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const addToCart = useCartStore((s) => s.addToCart);
  const toggleFavorite = useFavoritesStore((s) => s.toggleFavorite);
  const addToast = useToastStore((s) => s.addToast);

  const requireLogin = () => {
    if (isAuthenticated) return false;
    addToast(t('auth.loginRequired'), 'info');
    navigate('/login', { state: { from: location } });
    return true;
  };

  const showCartError = (error) =>
    addToast(
      error.code === 'MAX_STOCK' ? `${t('product.maxStockReached')} (${error.details?.maxStock ?? 0})` : error.message,
      'error'
    );

  return {
    showCartError,

    addProduct: async (product, quantity = 1, color = '', variant = '') => {
      if (requireLogin()) return false;
      try {
        const result = await addToCart(product.id, quantity, color, variant);
        if (result?.clamped) addToast(`${t('product.maxStockReached')} (${result.maxStock})`, 'info');
        else addToast(`${shortName(product)} ${t('home.addedToCart')}!`, 'success');
        return true;
      } catch (error) {
        showCartError(error);
        return false;
      }
    },

    toggleWishlist: async (product) => {
      if (requireLogin()) return;
      try {
        const added = await toggleFavorite(product.id);
        addToast(
          `${shortName(product)} ${t(added ? 'home.addedToWishlist' : 'home.removedFromWishlist')}`,
          added ? 'success' : 'info'
        );
      } catch (error) {
        addToast(error.message, 'error');
      }
    },
  };
};
