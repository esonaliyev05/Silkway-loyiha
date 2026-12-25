import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { card } from '../../lib/ui';
import { sellerService } from '../../services/sellerService';
import ErrorState from '../ErrorState';

const SellerOverview = () => {
  const { t } = useTranslation();
  const { data, error, refetch } = useQuery({ queryKey: ['seller', 'dashboard'], queryFn: sellerService.getDashboard });
  if (error) return <ErrorState message={error.message} onRetry={refetch} />;
  if (!data) return <div className="h-40 bg-slate-100 rounded-3xl animate-pulse" />;

  const money = (value) => `${value.toLocaleString()} ${t('common.som')}`;
  const tiles = [
    ['products', data.products],
    ['orders', data.orders],
    ['sold', data.sold],
    ['revenue', money(data.revenue)],
    ['commission', money(data.commission)],
    ['payout', money(data.payout)],
  ];
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {tiles.map(([key, value]) => (
          <div key={key} className={card}>
            <p className="text-xs text-slate-500">{t(`seller.${key}`)}</p>
            <p className="text-lg sm:text-xl font-black text-slate-900 mt-1">{value}</p>
          </div>
        ))}
      </div>
      <p className="text-[11px] text-slate-400">{t('seller.salesNote')}</p>
      <div className={`${card} text-xs`}>
        <h3 className="font-extrabold text-sm text-primary-900 mb-3">{t('seller.lowStock')}</h3>
        {data.lowStock.length === 0 && <p className="text-slate-500">{t('seller.lowStockEmpty')}</p>}
        <ul className="divide-y divide-slate-100">
          {data.lowStock.map((p) => (
            <li key={p.id} className="py-2 flex justify-between gap-3">
              <span className="truncate text-slate-700">{p.name}</span>
              <strong className={p.stock ? 'text-amber-600' : 'text-rose-600'}>{p.stock} {t('common.pieces')}</strong>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default SellerOverview;
