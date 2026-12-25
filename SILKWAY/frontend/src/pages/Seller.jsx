import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { FiClock, FiShoppingBag, FiSlash } from 'react-icons/fi';
import ErrorState from '../components/ErrorState';
import Field from '../components/Field';
import SellerOrders from '../components/seller/SellerOrders';
import SellerOverview from '../components/seller/SellerOverview';
import SellerProducts from '../components/seller/SellerProducts';
import { useRun } from '../hooks/useRun';
import { card, input, primaryButton } from '../lib/ui';
import { sellerService } from '../services/sellerService';
import { useAuthStore } from '../store/useAuthStore';

const TABS = { overview: SellerOverview, products: SellerProducts, orders: SellerOrders };

const Notice = ({ icon: Icon, title, children }) => (
  <div className={`${card} max-w-lg mx-auto text-center space-y-2`}>
    <Icon className="text-3xl text-brand-500 mx-auto" />
    <h2 className="text-lg font-extrabold text-primary-900">{title}</h2>
    <div className="text-xs text-slate-500 space-y-1">{children}</div>
  </div>
);

const ApplyForm = ({ seller }) => {
  const { t } = useTranslation();
  const { run, isSaving } = useRun();
  const [form, setForm] = useState({ shopName: seller?.shopName ?? '', description: seller?.description ?? '' });
  const bind = (key) => ({ value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }), className: input });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        run(() => sellerService.apply(form), t('seller.applied'));
      }}
      className={`${card} max-w-lg mx-auto space-y-4 text-xs`}
    >
      {seller && (
        <div role="alert" className="p-3 bg-rose-50 text-rose-700 rounded-xl">
          <strong>{t('seller.rejectedTitle')}</strong>
          {seller.note && <p>{t('seller.reason')}: {seller.note}</p>}
        </div>
      )}
      <div>
        <h2 className="text-lg font-extrabold text-primary-900">{t('seller.applyTitle')}</h2>
        <p className="text-slate-500 mt-1">{t('seller.applyDesc')}</p>
      </div>
      <Field label={`${t('seller.shopName')} *`}><input required minLength={2} maxLength={100} {...bind('shopName')} /></Field>
      <Field label={t('seller.shopDesc')}><textarea rows="3" maxLength={1000} {...bind('description')} /></Field>
      <button type="submit" disabled={isSaving} className={`${primaryButton} w-full`}>{t('seller.apply')}</button>
    </form>
  );
};

const Cabinet = ({ seller }) => {
  const { t } = useTranslation();
  const [tab, setTab] = useState('overview');
  const Panel = TABS[tab];
  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-bold text-brand-600">{t('seller.title')}</p>
        <h1 className="text-2xl font-black text-primary-900">{seller.shopName}</h1>
      </div>
      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {Object.keys(TABS).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition ${
              tab === key ? 'bg-primary-900 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:border-brand-300'
            }`}
          >
            {t(`seller.${key}`)}
          </button>
        ))}
      </div>
      <Panel />
    </div>
  );
};

const SellerContent = () => {
  const { t } = useTranslation();
  const role = useAuthStore((s) => s.user.role);
  const isStaff = role === 'manager' || role === 'boss';
  const { data: seller, error, refetch, isPending } = useQuery({
    queryKey: ['seller', 'me'],
    queryFn: sellerService.getProfile,
    enabled: !isStaff,
  });

  if (isStaff) return <Notice icon={FiShoppingBag} title={t('seller.title')}><p>{t('seller.staffNotice')}</p></Notice>;
  if (error) return <ErrorState message={error.message} onRetry={refetch} />;
  if (isPending) return <div className="h-64 bg-slate-100 rounded-3xl animate-pulse" />;
  if (!seller || seller.status === 'rejected') return <ApplyForm seller={seller} />;
  if (seller.status === 'pending') {
    return <Notice icon={FiClock} title={t('seller.pendingTitle')}><p>«{seller.shopName}»</p><p>{t('seller.pendingDesc')}</p></Notice>;
  }
  if (seller.status === 'blocked') {
    return (
      <Notice icon={FiSlash} title={t('seller.blockedTitle')}>
        {seller.note && <p>{t('seller.reason')}: {seller.note}</p>}
        <p>{t('seller.blockedDesc')}</p>
      </Notice>
    );
  }
  return <Cabinet seller={seller} />;
};

const Seller = () => (
  <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
    <SellerContent />
  </div>
);

export default Seller;
