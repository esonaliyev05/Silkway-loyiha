import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  FiHeart,
  FiShoppingCart,
  FiArrowLeft,
  FiTrash2,
} from 'react-icons/fi';
import { useFavoritesStore } from '../store/useFavoritesStore';
import { useCartStore } from '../store/useCartStore';
import { useToastStore } from '../store/useToastStore';
import { useShopActions } from '../hooks/useShopActions';
import ErrorState from '../components/ErrorState';
import Loader from '../components/Loader';
import ProductCard from '../components/ProductCard';

const Favorites = () => {
  const { t } = useTranslation();
  const { items, isLoading, error, fetchFavorites, toggleFavorite, clearFavorites } = useFavoritesStore();
  const addToCart = useCartStore((state) => state.addToCart);
  const addToast = useToastStore((state) => state.addToast);
  const { addProduct } = useShopActions();
  const [isBusy, setIsBusy] = useState(false);

  const run = async (action) => {
    setIsBusy(true);
    try {
      await action();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setIsBusy(false);
    }
  };

  const handleClear = () =>
    run(async () => {
      await clearFavorites();
      addToast(t('favorites.cleared'), 'info');
    });

  const handleAddAllToCart = () =>
    run(async () => {
      const results = await Promise.allSettled(items.map((item) => addToCart(item.id)));
      const addedCount = results.filter((r) => r.status === 'fulfilled').length;
      if (addedCount > 0) {
        addToast(`${addedCount} ${t('common.pieces')} — ${t('favorites.addedAll')}`, 'success');
      } else {
        addToast(t('product.outOfStock'), 'error');
      }
    });

  const handleMoveToCart = (item) =>
    run(async () => {
      if (await addProduct(item)) await toggleFavorite(item.id);
    });

  return (
    <div className="bg-[#F8FAFC] py-6 sm:py-8 font-sans min-h-screen pb-24 md:pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-16 space-y-6">

        {/* Breadcrumb & Title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
              <Link to="/" className="hover:text-brand-600 transition">
                {t('common.home')}
              </Link>
              <span>/</span>
              <span className="text-primary-900 font-semibold">{t('favorites.title')}</span>
            </div>
            <div className="flex items-baseline gap-3">
              <h1 className="text-xl sm:text-2xl font-extrabold text-primary-900 tracking-tight">
                {t('favorites.title')}
              </h1>
              <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">
                {items.length} {t('common.pieces')}
              </span>
            </div>
          </div>

          {items.length > 0 && (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleClear}
                disabled={isBusy}
                className="text-xs font-semibold text-slate-500 hover:text-rose-600 transition flex items-center gap-1.5"
              >
                <FiTrash2 />
                <span>{t('cart.remove')}</span>
              </button>
              <button
                type="button"
                onClick={handleAddAllToCart}
                disabled={isBusy}
                className="px-4 sm:px-5 py-2.5 bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white font-extrabold text-xs rounded-xl transition shadow-xs flex items-center justify-center gap-2 btn-press"
              >
                <FiShoppingCart />
                <span>{t('favorites.addAllToCart')}</span>
              </button>
            </div>
          )}
        </div>

        {isLoading && items.length === 0 ? (
          <Loader text={t('common.loading')} />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchFavorites} />
        ) : items.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 sm:p-16 text-center border border-slate-200/80 shadow-subtle max-w-lg mx-auto space-y-4 my-8">
            <div className="w-20 h-20 rounded-2xl bg-rose-50 text-rose-500 text-3xl flex items-center justify-center mx-auto shadow-inner">
              <FiHeart />
            </div>
            <h2 className="text-xl font-extrabold text-primary-900">{t('favorites.empty')}</h2>
            <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto leading-relaxed">
              {t('favorites.emptyDesc')}
            </p>
            <div className="pt-2">
              <Link
                to="/catalog"
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white font-extrabold text-xs sm:text-sm rounded-xl transition shadow-md btn-press"
              >
                <FiArrowLeft />
                <span>{t('cart.startShopping')}</span>
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
            {items.map((item) => (
              <div key={item.id} className="flex flex-col gap-2">
                <ProductCard product={item} />
                <button
                  type="button"
                  onClick={() => handleMoveToCart(item)}
                  disabled={isBusy}
                  className="w-full py-2 px-3 rounded-xl border border-primary-200 bg-white hover:bg-primary-900 hover:text-white text-primary-900 text-[11px] font-bold transition flex items-center justify-center gap-1.5 shadow-subtle"
                >
                  <FiShoppingCart className="text-xs" />
                  <span>{t('favorites.moveToCart')}</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Favorites;
