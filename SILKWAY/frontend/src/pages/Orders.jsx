import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  FiPackage,
  FiTruck,
  FiCheckCircle,
  FiArrowRight,
  FiRepeat,
  FiFileText,
  FiCopy,
  FiCheck,
  FiX,
  FiShoppingBag,
  FiMapPin,
  FiClock,
} from 'react-icons/fi';
import { CANCELLED, DELIVERED, useOrderStore } from '../store/useOrderStore';
import { useCartStore } from '../store/useCartStore';
import { useToastStore } from '../store/useToastStore';
import ErrorState from '../components/ErrorState';
import ProfileOrdersSkeleton from '../components/ProfileOrdersSkeleton';
import SafeImage from '../components/SafeImage';

const Orders = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { orders, isLoading, error, fetchOrders } = useOrderStore();
  const addToCart = useCartStore((state) => state.addToCart);
  const addToast = useToastStore((state) => state.addToast);

  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(text);
    addToast(`ID ${text} nusxalandi`, 'info');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const isActive = (o) => o.status !== DELIVERED && o.status !== CANCELLED;
  const activeCount = orders.filter(isActive).length;
  const deliveredCount = orders.filter((o) => o.status === DELIVERED).length;

  const filteredOrders = orders.filter((o) => {
    if (activeFilter === 'active') return isActive(o);
    if (activeFilter === 'delivered') return o.status === DELIVERED;
    return true;
  });

  const handleReorder = async (order) => {
    // id yo'q bo'lsa, mahsulot katalogdan o'chirilgan
    const results = await Promise.allSettled(
      order.items
        .filter((item) => item.id)
        .map((item) => addToCart(item.id, item.quantity, item.color, item.variant))
    );
    const addedCount = results.filter((r) => r.status === 'fulfilled').length;
    if (addedCount > 0) {
      const all = addedCount === order.items.length;
      addToast(all ? t('favorites.addedAll') : `${addedCount} / ${order.items.length} — ${t('home.addedToCart')}`, all ? 'success' : 'info');
      navigate('/cart');
    } else {
      addToast(t('product.outOfStock'), 'error');
    }
  };

  const getStatusBadge = (status) => {
    if (status === DELIVERED) {
      return {
        cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        icon: FiCheckCircle,
      };
    }
    if (status === CANCELLED) {
      return {
        cls: 'bg-rose-50 text-rose-700 border-rose-200',
        icon: FiX,
      };
    }
    if (status === 'Out for Delivery') {
      return {
        cls: 'bg-blue-50 text-blue-700 border-blue-200',
        icon: FiTruck,
      };
    }
    return {
      cls: 'bg-amber-50 text-amber-700 border-amber-200',
      icon: FiPackage,
    };
  };

  return (
    <div className="bg-[#f8fafc] py-6 sm:py-10 font-sans min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <Link to="/" className="hover:text-brand-500 transition-colors">
            {t('common.home')}
          </Link>
          <span>/</span>
          <Link to="/profile" className="hover:text-brand-500 transition-colors">
            {t('profile.title')}
          </Link>
          <span>/</span>
          <span className="text-primary-900 font-semibold">{t('orders.title')}</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-primary-900 tracking-tight">
              {t('orders.title')}
            </h1>
            <p className="text-xs text-gray-500 mt-1">
              {t('orders.subtitle')}
            </p>
          </div>

          <div className="flex items-center gap-2 bg-gray-100/80 p-1 rounded-xl self-start sm:self-auto border border-gray-200/60">
            {[
              { id: 'all', label: `${t('orders.all')} (${orders.length})` },
              { id: 'active', label: `${t('orders.active')} (${activeCount})` },
              { id: 'delivered', label: `${t('orders.delivered')} (${deliveredCount})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveFilter(tab.id)}
                className={`btn-press px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                  activeFilter === tab.id
                    ? 'bg-white text-primary-900 shadow-subtle'
                    : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {isLoading && orders.length === 0 ? (
          <ProfileOrdersSkeleton type="orders" />
        ) : error && orders.length === 0 ? (
          <ErrorState message={error} onRetry={fetchOrders} />
        ) : filteredOrders.length === 0 ? (
          <div className="bg-white rounded-3xl p-10 sm:p-16 text-center border border-gray-100 shadow-card space-y-4 max-w-lg mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-orange-50 text-brand-500 text-3xl flex items-center justify-center mx-auto shadow-inner">
              <FiShoppingBag />
            </div>
            <h2 className="text-xl font-extrabold text-primary-900">{t('orders.empty')}</h2>
            <p className="text-xs text-gray-500 leading-relaxed max-w-sm mx-auto">
              {t('orders.emptyDesc')}
            </p>
            <div className="pt-2">
              <Link
                to="/catalog"
                className="btn-press inline-flex items-center gap-2 px-6 py-3 bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs rounded-xl shadow-card transition"
              >
                <span>{t('cart.startShopping')}</span>
                <FiArrowRight />
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => {
              const badge = getStatusBadge(order.status);
              const BadgeIcon = badge.icon;

              return (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl border border-gray-100 shadow-card hover:shadow-card-hover transition-shadow overflow-hidden"
                >
                  <div className="p-4 sm:p-5 bg-gradient-to-r from-gray-50/80 to-white border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-primary-900 text-white flex items-center justify-center text-lg font-bold">
                        <FiPackage />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-extrabold text-sm sm:text-base text-primary-900">
                            {order.id}
                          </span>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(order.id)}
                            className="text-gray-400 hover:text-brand-500 text-xs p-1 rounded transition"
                            title="Copy ID"
                          >
                            {copiedId === order.id ? <FiCheck className="text-emerald-500" /> : <FiCopy />}
                          </button>
                        </div>
                        <p className="text-[11px] text-gray-400 flex items-center gap-1.5 mt-0.5">
                          <FiClock className="text-gray-400" />
                          <span>{order.date}</span>
                          {order.trackingCode && (
                            <>
                              <span>•</span>
                              <span className="font-mono text-slate-500">{order.trackingCode}</span>
                            </>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${badge.cls}`}
                      >
                        <BadgeIcon className="text-xs" />
                        <span>{t(`orderStatus.${order.status}`)}</span>
                      </span>

                      <Link
                        to={`/tracking?id=${order.id}`}
                        className="btn-press px-3.5 py-1.5 bg-brand-50 hover:bg-brand-100 text-brand-600 border border-brand-200/60 text-xs font-bold rounded-xl transition flex items-center gap-1.5"
                      >
                        <FiTruck className="text-xs" />
                        <span>{t('orders.trackOrder')}</span>
                      </Link>
                    </div>
                  </div>

                  <div className="p-4 sm:p-5 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {order.items?.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-3 p-3 bg-gray-50/70 rounded-xl border border-gray-100"
                        >
                          <SafeImage
                            src={item.image}
                            alt={item.name}
                            className="w-14 h-14 rounded-lg object-cover bg-white shrink-0 border border-gray-200"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-primary-900 truncate">{item.name}</p>
                            <p className="text-[11px] text-gray-500 mt-0.5">
                              {item.quantity} {t('common.pieces')} {item.color ? `· ${item.color}` : ''} · {item.storeName}
                            </p>
                            <p className="text-xs font-black text-brand-500 mt-1">
                              {(item.price || 0).toLocaleString()} {t('common.som')}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {order.address && (
                      <div className="flex items-center gap-2 text-xs text-gray-500 bg-gray-50 px-3 py-2 rounded-xl border border-gray-100">
                        <FiMapPin className="text-brand-500 shrink-0" />
                        <span className="truncate">{order.address}</span>
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-gray-100">
                      <div className="text-xs text-gray-500 space-y-0.5">
                        <div>
                          <span>{t('orders.total')}: </span>
                          <span className="font-black text-primary-900 text-base sm:text-lg ml-1">
                            {(order.total || 0).toLocaleString()} {t('common.som')}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          {t(order.paymentPlan === 'full' ? 'checkout.planFull' : 'checkout.planHalf')}: <strong className="text-brand-600">{order.advancePayment.toLocaleString()}</strong> • {t('cart.remaining50')} <strong>{order.remainingBalance.toLocaleString()}</strong> {t('common.som')}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 self-start sm:self-auto">
                        <button
                          type="button"
                          onClick={() => setSelectedReceipt(order)}
                          className="btn-press px-3.5 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-xs rounded-xl transition flex items-center gap-1.5"
                        >
                          <FiFileText />
                          <span>{t('orders.viewDetails')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleReorder(order)}
                          className="btn-press px-4 py-2 bg-primary-900 hover:bg-primary-800 text-white font-bold text-xs rounded-xl transition flex items-center gap-1.5 shadow-subtle"
                        >
                          <FiRepeat />
                          <span>{t('orders.reorder')}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Order Details / Receipt Modal */}
      {selectedReceipt && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          onClick={() => setSelectedReceipt(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-100 space-y-5"
          >
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-primary-900 text-white font-extrabold flex items-center justify-center text-xs">
                  SW
                </div>
                <div>
                  <h3 className="font-extrabold text-xs text-primary-900 uppercase tracking-wider">
                    SILKWAY EXPRESS ORDER
                  </h3>
                  <p className="text-[10px] text-gray-400">ID: {selectedReceipt.id}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReceipt(null)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 flex items-center justify-center transition"
              >
                <FiX />
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between py-1 border-b border-dashed border-gray-200 text-gray-500">
                <span>{t('orders.date')}:</span>
                <span className="font-semibold text-primary-900">{selectedReceipt.date}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-dashed border-gray-200 text-gray-500">
                <span>{t('checkout.recipient')}:</span>
                <span className="font-semibold text-primary-900">{selectedReceipt.recipient || 'Mijoz'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-dashed border-gray-200 text-gray-500">
                <span>{t('orders.status')}:</span>
                <span className="font-bold text-emerald-600">{t(`orderStatus.${selectedReceipt.status}`)}</span>
              </div>

              <div className="py-2 space-y-2">
                <p className="font-bold text-gray-700">{t('orders.items')}:</p>
                {selectedReceipt.items?.map((it, idx) => (
                  <div key={idx} className="flex justify-between text-gray-600">
                    <span className="truncate max-w-[220px]">
                      {it.quantity || 1}x {it.name}
                    </span>
                    <span className="font-semibold text-primary-900 shrink-0">
                      {((it.price || 0) * (it.quantity || 1)).toLocaleString()} {t('common.som')}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t-2 border-gray-900 space-y-1.5 text-xs">
                <div className="flex justify-between font-black text-primary-900 text-sm">
                  <span>{t('cart.total')}</span>
                  <span className="text-brand-500">
                    {(selectedReceipt.total || 0).toLocaleString()} {t('common.som')}
                  </span>
                </div>
                <div className="flex justify-between text-brand-700 font-bold">
                  <span>{t(selectedReceipt.paymentPlan === 'full' ? 'checkout.planFull' : 'checkout.planHalf')}:</span>
                  <span>
                    {selectedReceipt.advancePayment.toLocaleString()} {t('common.som')}
                  </span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>{t('cart.remaining50')}</span>
                  <span>
                    {selectedReceipt.remainingBalance.toLocaleString()} {t('common.som')}
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-2 flex items-center gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="btn-press flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs rounded-xl transition text-center"
              >
                PDF / Print
              </button>
              <button
                type="button"
                onClick={() => setSelectedReceipt(null)}
                className="btn-press flex-1 py-2.5 bg-primary-900 hover:bg-primary-800 text-white font-bold text-xs rounded-xl transition text-center"
              >
                {t('common.close')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;
