import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  FiSearch,
  FiCheck,
  FiArrowRight,
  FiCheckCircle,
  FiAlertCircle,
} from 'react-icons/fi';
import { CANCELLED, ORDER_STAGES, useOrderStore } from '../store/useOrderStore';
import { useAuthStore } from '../store/useAuthStore';
import { orderService } from '../services/orderService';
import { useTrackOrder } from '../hooks/useRealtime';
import { formatDateTime } from '../lib/format';
import ErrorState from '../components/ErrorState';
import Loader from '../components/Loader';

const Tracking = () => {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const orders = useOrderStore((state) => state.orders);
  const userId = useAuthStore((state) => state.user?.id);
  const isInitializing = useAuthStore((state) => state.isInitializing);

  const code = (searchParams.get('id') || orders[0]?.id || '').trim();
  const [trackNumber, setTrackNumber] = useState(code);
  useEffect(() => setTrackNumber(code), [code]);

  const {
    data: foundOrder,
    isFetching,
    error,
    refetch,
  } = useQuery({
    // Egasi to'liq ma'lumotni, boshqalar qisqartirilganini ko'radi: kalitda foydalanuvchi ham bor
    queryKey: ['track', code, userId],
    queryFn: () => orderService.track(code),
    enabled: !!code && !isInitializing,
    staleTime: 0,
    retry: false,
  });

  useTrackOrder(foundOrder?.orderNumber);

  const handleTrackSubmit = (e) => {
    e.preventDefault();
    const cleaned = trackNumber.trim();
    if (!cleaned) return;
    if (cleaned === code) refetch();
    else setSearchParams({ id: cleaned });
  };

  const reachedAt = (status) => foundOrder?.history.findLast((h) => h.status === status)?.createdAt;
  const stageIndex = ORDER_STAGES.indexOf(foundOrder?.status);
  const isCancelled = foundOrder?.status === CANCELLED;

  return (
    <div className="bg-[#F8FAFC] py-6 sm:py-8 font-sans min-h-screen pb-24 md:pb-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-8 space-y-6">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <Link to="/" className="hover:text-brand-600 transition">{t('common.home')}</Link>
          <span>/</span>
          <span className="text-primary-900 font-semibold">{t('tracking.title')}</span>
        </div>

        {/* Search Box */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-subtle space-y-5">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-primary-900 tracking-tight">
              {t('tracking.title')}
            </h1>
            <p className="text-xs text-slate-500 mt-1 max-w-xl">
              {t('tracking.desc')}
            </p>
          </div>

          <form onSubmit={handleTrackSubmit} className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
              <input
                type="text"
                value={trackNumber}
                onChange={(e) => setTrackNumber(e.target.value)}
                placeholder={t('tracking.inputPlaceholder')}
                className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm font-bold text-slate-800 placeholder-slate-400 focus:bg-white focus:border-brand-500 outline-none transition"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3 bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white font-extrabold text-xs sm:text-sm rounded-xl transition shadow-xs btn-press shrink-0 flex items-center justify-center gap-2"
            >
              <span>{t('tracking.trackBtn')}</span>
              <FiArrowRight />
            </button>
          </form>

          {orders.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span className="text-slate-400 font-medium">{t('tracking.myOrders')}</span>
              {orders.slice(0, 4).map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => {
                    setSearchParams({ id: o.id });
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-brand-50 hover:text-brand-600 font-bold text-slate-700 transition"
                >
                  {o.id}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Result or Not Found */}
        {!code ? null : !foundOrder && (isFetching || isInitializing) ? (
          <Loader text={t('common.loading')} />
        ) : error && error.status !== 404 ? (
          <ErrorState message={error.message} onRetry={refetch} />
        ) : !foundOrder ? (
          <div className="bg-white rounded-3xl p-10 text-center border border-slate-200/80 shadow-subtle space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-500 text-2xl flex items-center justify-center mx-auto">
              <FiAlertCircle />
            </div>
            <h2 className="text-lg font-extrabold text-primary-900">{t('tracking.notFound')}</h2>
            <p className="text-xs text-slate-500 max-w-md mx-auto">{t('tracking.notFoundDesc')}</p>
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-subtle space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">
              <div>
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  {t('tracking.orderId')} {foundOrder.trackingCode ? `• ${foundOrder.trackingCode}` : ''}
                </span>
                <h2 className="text-xl sm:text-2xl font-black text-primary-900 tracking-tight">
                  {foundOrder.id}
                </h2>
              </div>

              <span
                className={`px-3.5 py-1.5 rounded-full font-bold text-xs flex items-center gap-1.5 self-start sm:self-auto border ${
                  isCancelled
                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                }`}
              >
                <FiCheckCircle />
                <span>{t(`orderStatus.${foundOrder.status}`)}</span>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                <span className="text-[10px] text-slate-400 font-bold uppercase">{t('checkout.recipient')}</span>
                <p className="font-bold text-slate-800 truncate">{foundOrder.recipient}</p>
              </div>
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                <span className="text-[10px] text-slate-400 font-bold uppercase">{t('checkout.address')}</span>
                <p className="font-bold text-slate-800 truncate">{foundOrder.address}</p>
              </div>
              {foundOrder.courier && (
                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 space-y-0.5">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">{t('tracking.courier')}</span>
                  <p className="font-bold text-slate-800">
                    {foundOrder.courier.name} •{' '}
                    <a href={`tel:${foundOrder.courier.phone.replace(/\s/g, '')}`} className="text-brand-600">{foundOrder.courier.phone}</a>
                  </p>
                </div>
              )}
            </div>

            {isCancelled ? (
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-semibold">
                {t('tracking.cancelled')}
              </div>
            ) : (
              <div className="pt-4 space-y-3">
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-6">
                  {t('tracking.stages')}
                </h3>

                <div className="relative pl-6 sm:pl-8 space-y-6 before:absolute before:left-2.5 sm:before:left-3.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-200">
                  {ORDER_STAGES.map((stage, idx) => {
                    const isPassed = idx <= stageIndex;
                    const isCurrent = idx === stageIndex;

                    return (
                      <div key={stage} className="relative flex items-start gap-4">
                        <div
                          className={`absolute -left-6 sm:-left-8 top-0.5 w-5 sm:w-7 h-5 sm:h-7 rounded-full flex items-center justify-center text-xs font-black transition-all ${
                            isCurrent
                              ? 'bg-brand-500 text-white ring-4 ring-brand-500/20'
                              : isPassed
                              ? 'bg-emerald-600 text-white'
                              : 'bg-white border-2 border-slate-300 text-slate-400'
                          }`}
                        >
                          {isPassed ? <FiCheck className="text-[10px] stroke-[3]" /> : idx + 1}
                        </div>

                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4
                              className={`font-bold text-xs sm:text-sm ${
                                isCurrent
                                  ? 'text-brand-600 font-extrabold'
                                  : isPassed
                                  ? 'text-slate-900'
                                  : 'text-slate-400'
                              }`}
                            >
                              {t(`orderStatus.${stage}`)}
                            </h4>
                            {isCurrent && (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-brand-50 text-brand-600 border border-brand-200">
                                {t('tracking.current')}
                              </span>
                            )}
                          </div>
                          <p className={`text-xs ${isPassed ? 'text-slate-500' : 'text-slate-400'}`}>
                            {t(`orderStatusDesc.${stage}`)}
                          </p>
                          {isPassed && reachedAt(stage) && (
                            <p className="text-[10px] text-slate-400">{formatDateTime(reachedAt(stage))}</p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Tracking;
