import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  FiTrash2,
  FiPlus,
  FiMinus,
  FiArrowRight,
  FiShoppingBag,
  FiTruck,
  FiLock,
} from 'react-icons/fi';
import { useCartStore } from '../store/useCartStore';
import { useToastStore } from '../store/useToastStore';
import { useDeliveryStore } from '../store/useDeliveryStore';
import { useShopActions } from '../hooks/useShopActions';
import ErrorState from '../components/ErrorState';
import Loader from '../components/Loader';
import SafeImage from '../components/SafeImage';

const Cart = () => {
  const { t } = useTranslation();
  const {
    items,
    isLoading,
    error,
    fetchCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    getSubtotal,
  } = useCartStore();

  const addToast = useToastStore((state) => state.addToast);
  const { showCartError } = useShopActions();
  const { getShipping } = useDeliveryStore();

  const subtotal = getSubtotal();
  const shipping = getShipping(subtotal);
  const total = subtotal + shipping.deliveryFee;
  const advance50 = Math.round(total * 0.5);
  const remaining50 = Math.max(0, total - advance50);

  const handleRemove = async (item) => {
    try {
      await removeFromCart(item.cartItemId);
      addToast(`"${item.name.slice(0, 25)}..." ${t('cart.remove').toLowerCase()}`, 'info');
    } catch (err) {
      showCartError(err);
    }
  };

  const handleQtyChange = (item, delta) => updateQuantity(item.cartItemId, delta).catch(showCartError);

  const handleClear = async () => {
    try {
      await clearCart();
      addToast(t('cart.cleared'), 'info');
    } catch (err) {
      showCartError(err);
    }
  };

  return (
    <div className="bg-[#F8FAFC] py-6 sm:py-8 font-sans min-h-screen pb-24 md:pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-16 space-y-6">

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Link to="/" className="hover:text-brand-600 transition">
            {t('common.home')}
          </Link>
          <span>/</span>
          <span className="text-primary-900 font-semibold">{t('nav.cart')}</span>
        </div>

        {/* Title & Clear Action */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-200">
          <div className="flex items-baseline gap-3">
            <h1 className="text-xl sm:text-2xl font-extrabold text-primary-900 tracking-tight">
              {t('cart.title')}
            </h1>
            <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">
              {items.reduce((acc, i) => acc + i.quantity, 0)} {t('common.pieces')}
            </span>
          </div>

          {items.length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              className="text-xs font-semibold text-slate-500 hover:text-rose-600 transition flex items-center gap-1.5 self-start sm:self-auto"
            >
              <FiTrash2 className="text-sm" />
              <span>{t('cart.clearCart')}</span>
            </button>
          )}
        </div>

        {isLoading && items.length === 0 ? (
          <Loader text={t('common.loading')} />
        ) : error && items.length === 0 ? (
          <ErrorState message={error} onRetry={fetchCart} />
        ) : items.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 sm:p-16 text-center border border-slate-200/80 shadow-subtle max-w-lg mx-auto space-y-4 my-8">
            <div className="w-20 h-20 rounded-2xl bg-orange-50 text-brand-500 text-3xl flex items-center justify-center mx-auto shadow-inner">
              <FiShoppingBag />
            </div>
            <h2 className="text-xl font-extrabold text-primary-900">{t('cart.emptyTitle')}</h2>
            <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto leading-relaxed">
              {t('cart.emptyDesc')}
            </p>
            <div className="pt-2">
              <Link
                to="/catalog"
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white font-extrabold text-xs sm:text-sm rounded-xl transition shadow-md btn-press"
              >
                <span>{t('cart.startShopping')}</span>
                <FiArrowRight />
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

            {/* Left 8 cols: Cart Items */}
            <div className="lg:col-span-8 space-y-4">

              {/* Free Express Shipping Progress */}
              <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-subtle space-y-2">
                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="font-bold text-slate-800 flex items-center gap-1.5">
                    <FiTruck className="text-brand-500 text-sm shrink-0" />
                    {shipping.isFreeByThreshold ? (
                      <span className="text-emerald-600">{t('cart.freeShippingReached')} 🎉</span>
                    ) : (
                      <span>
                        {t('cart.freeShippingRemaining')}{' '}
                        <strong className="text-brand-600 font-extrabold">
                          {shipping.remainingForFree.toLocaleString()} {t('common.som')}
                        </strong>
                      </span>
                    )}
                  </span>
                  <span className="font-extrabold text-brand-600 shrink-0">{shipping.progress}%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      shipping.isFreeByThreshold ? 'bg-emerald-500' : 'bg-brand-500'
                    }`}
                    style={{ width: `${shipping.progress}%` }}
                  />
                </div>
              </div>

              {/* Items List */}
              <div className="space-y-3">
                {items.map((item) => {
                  const key = item.cartItemId || `${item.id}-${item.color}-${item.variant}`;
                  const atMaxStock = item.quantity >= item.stock;
                  return (
                    <div
                      key={key}
                      className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-subtle flex flex-col sm:flex-row items-center gap-4 hover:border-slate-300 transition group"
                    >
                      <Link
                        to={`/product/${item.id}`}
                        className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden bg-slate-50 shrink-0 border border-slate-100"
                      >
                        <SafeImage
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        />
                      </Link>

                      <div className="flex-1 space-y-1.5 text-center sm:text-left w-full min-w-0">
                        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5">
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                            {item.storeName}
                          </span>
                          <span className="text-[10px] text-slate-400 font-semibold">
                            {item.stock > 0 ? item.deliveryDays : t('product.outOfStock')}
                          </span>
                        </div>

                        <Link to={`/product/${item.id}`}>
                          <h3 className="text-xs sm:text-sm font-bold text-slate-800 hover:text-brand-600 transition line-clamp-2 leading-snug">
                            {item.name}
                          </h3>
                        </Link>

                        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs text-slate-500 pt-0.5">
                          {item.color && (
                            <span className="bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-md font-medium text-[11px]">
                              {t('cart.color')}: <strong>{item.color}</strong>
                            </span>
                          )}
                          {item.variant && (
                            <span className="bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-md font-medium text-[11px]">
                              {t('cart.variant')}: <strong>{item.variant}</strong>
                            </span>
                          )}
                        </div>

                        <div className="flex items-baseline justify-center sm:justify-start gap-2 pt-1">
                          <p className="text-sm sm:text-base font-black text-primary-900">
                            {(item.price * item.quantity).toLocaleString()} <span className="text-xs font-semibold">{t('common.som')}</span>
                          </p>
                          <span className="text-[11px] text-slate-400 font-medium">
                            ({item.price.toLocaleString()} × {item.quantity})
                          </span>
                        </div>
                      </div>

                      <div className="flex sm:flex-col items-center justify-between sm:items-end gap-3 w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                        <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl overflow-hidden shadow-xs">
                          <button
                            type="button"
                            onClick={() => handleQtyChange(item, -1)}
                            className="w-8 h-8 flex items-center justify-center font-bold text-slate-600 hover:bg-slate-200 transition"
                            aria-label="Kamaytirish"
                          >
                            <FiMinus className="text-xs" />
                          </button>
                          <span className="w-8 text-center text-xs font-extrabold text-primary-900">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleQtyChange(item, 1)}
                            disabled={atMaxStock}
                            className="w-8 h-8 flex items-center justify-center font-bold text-slate-600 hover:bg-slate-200 disabled:opacity-40 transition"
                            aria-label="Oshirish"
                          >
                            <FiPlus className="text-xs" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemove(item)}
                          className="text-slate-400 hover:text-rose-500 transition p-1.5 rounded-lg flex items-center gap-1 text-xs"
                          title={t('cart.remove')}
                        >
                          <FiTrash2 className="text-base" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right 4 cols: Order Summary */}
            <div className="lg:col-span-4 space-y-4">
              <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-subtle space-y-5 sticky top-24">
                <h3 className="text-base font-extrabold text-primary-900 pb-3 border-b border-slate-100">
                  {t('cart.orderSummary')}
                </h3>

                <div className="space-y-3 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500 font-medium">{t('cart.totalItems')}</span>
                    <span className="font-bold text-slate-800">
                      {items.reduce((acc, i) => acc + i.quantity, 0)} {t('common.pieces')}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-slate-500 font-medium">{t('cart.subtotal')}</span>
                    <span className="font-bold text-slate-800">
                      {subtotal.toLocaleString()} {t('common.som')}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-slate-500 font-medium">{t('cart.delivery')}</span>
                    <span className={`font-bold ${shipping.isFree ? 'text-emerald-600' : 'text-blue-600'}`}>
                      {shipping.isFree ? t('cart.free') : shipping.isReady ? `${shipping.deliveryFee.toLocaleString()} ${t('common.som')}` : '…'}
                    </span>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex justify-between items-baseline">
                    <span className="text-sm font-extrabold text-primary-900">{t('cart.total')}</span>
                    <div className="text-right">
                      <span className="text-xl sm:text-2xl font-black text-brand-600 tracking-tight block">
                        {total.toLocaleString()} <span className="text-xs font-bold text-slate-600">{t('common.som')}</span>
                      </span>
                    </div>
                  </div>

                  {/* 50% Advance Payment Preview */}
                  <div className="p-3 rounded-2xl bg-brand-50/70 border border-brand-200/60 space-y-1.5">
                    <div className="flex justify-between text-brand-800 font-extrabold">
                      <span>{t('cart.advance50')}</span>
                      <span>{advance50.toLocaleString()} {t('common.som')}</span>
                    </div>
                    <div className="flex justify-between text-slate-500 text-[11px]">
                      <span>{t('cart.remaining50')}</span>
                      <span className="font-semibold">{remaining50.toLocaleString()} {t('common.som')}</span>
                    </div>
                  </div>
                </div>

                <Link
                  to="/checkout"
                  className="w-full py-3.5 bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white font-extrabold text-sm rounded-xl transition shadow-md flex items-center justify-center gap-2 btn-press"
                >
                  <span>{t('cart.checkoutBtn')}</span>
                  <FiArrowRight />
                </Link>

                <div className="flex items-center gap-2 text-[11px] text-slate-400 justify-center pt-1">
                  <FiLock className="text-emerald-500 text-xs shrink-0" />
                  <span>{t('cart.securePayment')}</span>
                </div>
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
