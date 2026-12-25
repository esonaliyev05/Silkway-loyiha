import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  FiTruck,
  FiMapPin,
  FiCheckCircle,
  FiUser,
  FiPhone,
  FiShoppingBag,
  FiArrowLeft,
  FiLock,
  FiMessageSquare,
  FiSend,
  FiInfo,
  FiArrowRight,
} from 'react-icons/fi';
import { useCartStore } from '../store/useCartStore';
import { useAuthStore } from '../store/useAuthStore';
import { useOrderStore } from '../store/useOrderStore';
import { useToastStore } from '../store/useToastStore';
import { useDeliveryStore } from '../store/useDeliveryStore';
import ErrorState from '../components/ErrorState';
import Loader from '../components/Loader';
import SafeImage from '../components/SafeImage';

const Checkout = () => {
  const { t } = useTranslation();
  const { items, isLoading, error, fetchCart, getSubtotal } = useCartStore();
  const user = useAuthStore((state) => state.user);
  const createOrder = useOrderStore((state) => state.createOrder);
  const queryClient = useQueryClient();
  const addToast = useToastStore((state) => state.addToast);
  const { config: delivery, getShipping, fetchDelivery } = useDeliveryStore();

  const [deliveryType, setDeliveryType] = useState('courier');
  const [paymentMethod, setPaymentMethod] = useState('payme');
  const [paymentPlan, setPaymentPlan] = useState('half');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdOrder, setCreatedOrder] = useState(null);

  const [formData, setFormData] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    telegram: '',
    region: 'Toshkent shahri',
    city: user?.city || 'Yunusobod tumani',
    address: user?.address || '',
    notes: '',
  });

  const subtotal = getSubtotal();
  const shipping = getShipping(subtotal, deliveryType, formData.region);
  const total = subtotal + shipping.deliveryFee;
  const advancePayment = paymentPlan === 'full' ? total : Math.round(total * 0.5);
  const remainingBalance = Math.max(0, total - advancePayment);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleCompleteOrder = async (e) => {
    e.preventDefault();

    if (items.length === 0) {
      addToast(t('checkout.emptyCartDesc'), 'error');
      return;
    }

    if (!formData.fullName.trim() || !formData.phone.trim() || !formData.address.trim()) {
      addToast(t('auth.fillAll'), 'error');
      return;
    }

    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      // Tarkib serverdagi savatdan olinadi, summalar ham serverda hisoblanadi
      const order = await createOrder({
        recipient: formData.fullName,
        phone: formData.phone,
        telegram: formData.telegram,
        deliveryType,
        region: formData.region,
        city: formData.city,
        address: formData.address,
        notes: formData.notes,
        paymentMethod,
        paymentPlan,
        expectedTotal: total,
      });
      setCreatedOrder(order);
      addToast(`${t('checkout.orderPlaced')} ID: ${order.id}`, 'success');
      queryClient.invalidateQueries();
    } catch (err) {
      const { name, available } = err.details || {};
      addToast(name ? `"${name}": ${err.message} (${available})` : err.message, 'error', 6000);
      if (err.code === 'PRICE_CHANGED') await fetchDelivery();
    } finally {
      // Muvaffaqiyatda server savatni bo'shatgan, xatoda esa narx/qoldiq yangilanadi
      await fetchCart();
      setIsSubmitting(false);
    }
  };

  if (createdOrder) {
    return (
      <div className="bg-[#F8FAFC] py-12 font-sans min-h-[75vh] flex items-center justify-center px-4">
        <div className="max-w-lg w-full bg-white p-8 sm:p-10 rounded-3xl border border-slate-200/80 shadow-card space-y-6 text-center">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 text-3xl flex items-center justify-center mx-auto">
            <FiCheckCircle />
          </div>
          <div className="space-y-2">
            <span className="inline-block px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-xs font-bold">
              ID: {createdOrder.id} • {t(`orderStatus.${createdOrder.status}`)}
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold text-primary-900">
              {t('checkout.orderPlaced')}
            </h2>
            <p className="text-xs text-slate-500 leading-relaxed">
              {t('checkout.backendNotice')}
            </p>
          </div>

          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 text-xs space-y-2 text-left">
            <div className="flex justify-between">
              <span className="text-slate-500">{t('cart.total')}</span>
              <span className="font-extrabold text-primary-900">
                {createdOrder.total.toLocaleString()} {t('common.som')}
              </span>
            </div>
            <div className="flex justify-between text-brand-700">
              <span className="font-bold">{t('checkout.advanceDueNow')}:</span>
              <span className="font-black">
                {createdOrder.advancePayment.toLocaleString()} {t('common.som')}
              </span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>{t('checkout.remainingBalance')}:</span>
              <span className="font-bold">
                {createdOrder.remainingBalance.toLocaleString()} {t('common.som')}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              to={`/tracking?id=${createdOrder.id}`}
              className="flex-1 py-3 px-4 bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 btn-press"
            >
              <span>{t('orders.trackOrder')}</span>
              <FiArrowRight />
            </Link>
            <Link
              to="/catalog"
              className="flex-1 py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition flex items-center justify-center gap-2"
            >
              <span>{t('catalog.title')}</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0 && (isLoading || error)) {
    return isLoading ? (
      <Loader text={t('common.loading')} />
    ) : (
      <ErrorState message={error} onRetry={fetchCart} />
    );
  }

  if (items.length === 0) {
    return (
      <div className="bg-[#F8FAFC] py-16 font-sans min-h-[70vh] flex items-center justify-center">
        <div className="max-w-md w-full mx-4 text-center bg-white p-10 rounded-3xl border border-slate-200/80 shadow-subtle space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-orange-50 text-brand-500 text-3xl flex items-center justify-center mx-auto">
            <FiShoppingBag />
          </div>
          <h2 className="text-xl font-extrabold text-primary-900">{t('checkout.emptyCart')}</h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            {t('checkout.emptyCartDesc')}
          </p>
          <div className="pt-2">
            <Link
              to="/catalog"
              className="inline-flex items-center gap-2 px-6 py-3 bg-brand-500 hover:bg-brand-600 text-white font-extrabold text-xs rounded-xl transition shadow-md btn-press"
            >
              <FiArrowLeft />
              <span>{t('cart.startShopping')}</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F8FAFC] py-6 sm:py-8 font-sans min-h-screen pb-24 md:pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-16 space-y-6">

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Link to="/" className="hover:text-brand-600 transition">{t('common.home')}</Link>
          <span>/</span>
          <Link to="/cart" className="hover:text-brand-600 transition">{t('nav.cart')}</Link>
          <span>/</span>
          <span className="text-primary-900 font-semibold">{t('checkout.title')}</span>
        </div>

        <h1 className="text-xl sm:text-2xl font-extrabold text-primary-900 tracking-tight pb-2 border-b border-slate-200">
          {t('checkout.title')}
        </h1>

        <form onSubmit={handleCompleteOrder}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

            {/* Left 8 cols */}
            <div className="lg:col-span-8 space-y-6">

              {/* 1. Recipient Info */}
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-subtle space-y-4">
                <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                  <div className="w-8 h-8 rounded-full bg-primary-900 text-white flex items-center justify-center font-black text-xs">
                    1
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm sm:text-base text-primary-900">
                      {t('checkout.recipient')}
                    </h3>
                    <p className="text-[11px] text-slate-400">{t('checkout.recipientHint')}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                  <div className="space-y-1.5">
                    <label className="font-bold text-slate-700">{t('checkout.fullName')} *</label>
                    <div className="relative flex items-center">
                      <FiUser className="absolute left-3 text-slate-400 text-sm" />
                      <input
                        type="text"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleChange}
                        required
                        placeholder="Ism va Familiya"
                        className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:border-brand-500 outline-none transition"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-bold text-slate-700">{t('checkout.phone')} *</label>
                    <div className="relative flex items-center">
                      <FiPhone className="absolute left-3 text-slate-400 text-sm" />
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        required
                        placeholder="+998 90 123 45 67"
                        className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:border-brand-500 outline-none transition"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-bold text-slate-700">Telegram</label>
                    <div className="relative flex items-center">
                      <FiSend className="absolute left-3 text-slate-400 text-sm" />
                      <input
                        type="text"
                        name="telegram"
                        value={formData.telegram}
                        onChange={handleChange}
                        placeholder="@username"
                        className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:border-brand-500 outline-none transition"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* 2. Delivery Method */}
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-subtle space-y-5">
                <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                  <div className="w-8 h-8 rounded-full bg-primary-900 text-white flex items-center justify-center font-black text-xs">
                    2
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm sm:text-base text-primary-900">
                      {t('checkout.deliveryAddress')}
                    </h3>
                    <p className="text-[11px] text-slate-400">{t('checkout.addressHint')}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() => setDeliveryType('courier')}
                    className={`p-4 rounded-2xl border-2 text-left transition flex items-start gap-3 ${
                      deliveryType === 'courier'
                        ? 'border-brand-500 bg-brand-50/30 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className={`p-2 rounded-xl shrink-0 ${deliveryType === 'courier' ? 'bg-brand-500 text-white' : 'bg-slate-100 text-slate-500'}`}>
                      <FiTruck className="text-lg" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900">{t('checkout.courierDelivery')}</h4>
                      <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">{t('checkout.courierDesc')}</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeliveryType('pickup')}
                    className={`p-4 rounded-2xl border-2 text-left transition flex items-start gap-3 ${
                      deliveryType === 'pickup'
                        ? 'border-brand-500 bg-brand-50/30 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className={`p-2 rounded-xl shrink-0 ${deliveryType === 'pickup' ? 'bg-brand-500 text-white' : 'bg-slate-100 text-slate-500'}`}>
                      <FiMapPin className="text-lg" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900">{t('checkout.pickupPoint')}</h4>
                      <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">{t('checkout.pickupDesc')}</p>
                    </div>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs pt-1">
                  <div className="space-y-1.5">
                    <label className="font-bold text-slate-700">{t('checkout.city')} *</label>
                    <select
                      name="region"
                      value={formData.region}
                      onChange={handleChange}
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:border-brand-500 outline-none transition cursor-pointer"
                    >
                      {(delivery?.regions ?? [formData.region]).map((reg) => (
                        <option key={reg} value={reg}>{reg}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-bold text-slate-700">{t('checkout.district')} *</label>
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      required
                      placeholder="Yunusobod tumani"
                      className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:border-brand-500 outline-none transition"
                    />
                  </div>
                </div>

                <div className="space-y-1.5 text-xs">
                  <label className="font-bold text-slate-700">{t('checkout.address')} *</label>
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    required
                    placeholder="Amir Temur ko‘chasi, 45-uy, 12-xonadon"
                    className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:border-brand-500 outline-none transition"
                  />
                </div>

                <div className="space-y-1.5 text-xs">
                  <label className="font-bold text-slate-700 flex items-center gap-1.5">
                    <FiMessageSquare className="text-slate-400" />
                    <span>{t('checkout.notes')}</span>
                  </label>
                  <textarea
                    rows="2"
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    placeholder="Kuryer yoki qadoqlash bo‘yicha istaklaringiz..."
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 focus:bg-white focus:border-brand-500 outline-none transition resize-none text-xs"
                  />
                </div>
              </div>

              {/* 3. Payment Plan (50% advance or full) + Method */}
              <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-subtle space-y-4">
                <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                  <div className="w-8 h-8 rounded-full bg-primary-900 text-white flex items-center justify-center font-black text-xs">
                    3
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm sm:text-base text-primary-900">
                      {t('checkout.paymentMethod')}
                    </h3>
                    <p className="text-[11px] text-slate-400">{t('checkout.advanceNote')}</p>
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <p className="font-bold text-slate-700">{t('checkout.paymentPlan')}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      { id: 'half', name: t('checkout.planHalf'), desc: t('checkout.planHalfDesc') },
                      { id: 'full', name: t('checkout.planFull'), desc: t('checkout.planFullDesc') },
                    ].map((plan) => (
                      <button
                        type="button"
                        key={plan.id}
                        onClick={() => setPaymentPlan(plan.id)}
                        aria-pressed={paymentPlan === plan.id}
                        className={`p-4 rounded-2xl border-2 text-left transition ${
                          paymentPlan === plan.id
                            ? 'border-brand-500 bg-brand-50/30 shadow-xs'
                            : 'border-slate-200 hover:border-slate-300 bg-white'
                        }`}
                      >
                        <p className="font-extrabold text-slate-900">{plan.name}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">{plan.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  {[
                    { id: 'payme', name: 'Payme', icon: '💳' },
                    { id: 'click', name: 'Click Up', icon: '📱' },
                    { id: 'uzum', name: 'Uzum Bank', icon: '🍇' },
                    { id: 'cash', name: t('checkout.cash'), icon: '💵' },
                  ].map((p) => (
                    <button
                      type="button"
                      key={p.id}
                      onClick={() => setPaymentMethod(p.id)}
                      className={`p-3.5 rounded-2xl border-2 cursor-pointer transition text-center space-y-1.5 ${
                        paymentMethod === p.id
                          ? 'border-brand-500 bg-brand-50/30 shadow-xs'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <span className="text-2xl block">{p.icon}</span>
                      <p className="font-extrabold text-slate-800">{p.name}</p>
                      <span className="inline-block text-[10px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                        {paymentPlan === 'full' ? '100%' : '50%'}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200/70 flex items-start gap-2.5 text-xs text-amber-900">
                  <FiInfo className="text-amber-600 text-base shrink-0 mt-0.5" />
                  <p className="leading-relaxed">{t('checkout.backendNotice')}</p>
                </div>
              </div>
            </div>

            {/* Right 4 cols: Order Summary with Payment Breakdown */}
            <div className="lg:col-span-4 space-y-4">
              <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-subtle space-y-5 sticky top-24">
                <h3 className="text-base font-extrabold text-primary-900 pb-3 border-b border-slate-100">
                  {t('cart.orderSummary')}
                </h3>

                <div className="space-y-2.5 max-h-60 overflow-y-auto slim-scrollbar pr-1">
                  {items.map((i) => (
                    <div key={i.cartItemId || `${i.id}-${i.color}`} className="flex items-center gap-3 text-xs">
                      <SafeImage src={i.image} className="w-12 h-12 rounded-xl object-cover bg-slate-50 shrink-0 border border-slate-100" />
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-slate-800 truncate">{i.name}</p>
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                          <span className="text-emerald-600 font-bold">{i.storeName}</span>
                          <span>• {i.quantity} {t('common.pieces')}</span>
                        </div>
                      </div>
                      <span className="font-bold text-slate-700 shrink-0">{(i.price * i.quantity).toLocaleString()}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-2.5 text-xs pt-3 border-t border-slate-100">
                  <div className="flex justify-between text-slate-500">
                    <span>{t('cart.subtotal')}</span>
                    <span className="font-bold text-slate-800">{subtotal.toLocaleString()} {t('common.som')}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>{t('cart.delivery')}</span>
                    <span className={`font-bold ${shipping.isFree ? 'text-emerald-600' : 'text-blue-600'}`}>
                      {shipping.isFree ? t('cart.free') : shipping.isReady ? `${shipping.deliveryFee.toLocaleString()} ${t('common.som')}` : '…'}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex justify-between items-baseline">
                    <span className="text-sm font-extrabold text-primary-900">{t('cart.total')}</span>
                    <div className="text-right">
                      <span className="text-xl font-black text-primary-900 block">
                        {total.toLocaleString()} <span className="text-xs font-bold text-slate-600">{t('common.som')}</span>
                      </span>
                    </div>
                  </div>

                  {/* Payment Breakdown */}
                  <div className="p-3.5 rounded-2xl bg-brand-50 border border-brand-200 space-y-2">
                    <div className="flex justify-between items-baseline">
                      <span className="font-extrabold text-brand-700">{t('checkout.advanceDueNow')}</span>
                      <span className="text-lg font-black text-brand-600">
                        {advancePayment.toLocaleString()} {t('common.som')}
                      </span>
                    </div>
                    <div className="flex justify-between text-[11px] text-slate-600 pt-1 border-t border-brand-200/60">
                      <span>{t('checkout.remainingBalance')}</span>
                      <span className="font-bold text-slate-800">
                        {remainingBalance.toLocaleString()} {t('common.som')}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white font-extrabold text-sm rounded-xl transition shadow-md flex items-center justify-center gap-2 btn-press disabled:opacity-75"
                >
                  {isSubmitting ? (
                    <span>{t('common.loading')}</span>
                  ) : (
                    <>
                      <FiCheckCircle className="text-base" />
                      <span>{t('checkout.confirmBtn')}</span>
                    </>
                  )}
                </button>

                <div className="flex items-center gap-2 text-[11px] text-slate-400 justify-center">
                  <FiLock className="text-emerald-500 text-xs shrink-0" />
                  <span>{t('cart.securePayment')}</span>
                </div>
              </div>
            </div>

          </div>
        </form>
      </div>
    </div>
  );
};

export default Checkout;
