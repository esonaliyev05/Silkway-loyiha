import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { formatDateTime } from '../../lib/format';
import { card } from '../../lib/ui';
import { sellerService } from '../../services/sellerService';
import ErrorState from '../ErrorState';
import Pager from '../Pager';
import SafeImage from '../SafeImage';

const SellerOrders = () => {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const { data, error, refetch } = useQuery({
    queryKey: ['seller', 'orders', page],
    queryFn: () => sellerService.getOrders({ page, limit: 10 }),
    placeholderData: (previous) => previous,
  });
  if (error) return <ErrorState message={error.message} onRetry={refetch} />;
  if (!data) return <div className="h-40 bg-slate-100 rounded-3xl animate-pulse" />;

  const money = (value) => `${value.toLocaleString()} ${t('common.som')}`;
  return (
    <div className="space-y-4 text-xs">
      <p className="text-slate-500">{t('seller.ordersNote')}</p>
      {data.items.length === 0 && <p className={`${card} text-center text-slate-500`}>{t('seller.noOrders')}</p>}
      {data.items.map((order) => (
        <article key={order.orderNumber} className={`${card} space-y-3`}>
          <header className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <strong className="text-sm text-slate-900">{order.orderNumber}</strong>
              <p className="text-slate-400">{formatDateTime(order.createdAt)} · {order.region}</p>
            </div>
            <span className="px-2.5 py-1 rounded-lg font-bold bg-brand-50 text-brand-700">{t(`orderStatus.${order.status}`)}</span>
          </header>
          <ul className="divide-y divide-slate-100">
            {order.items.map((item) => (
              <li key={item.id} className="py-2 flex items-center gap-3">
                <SafeImage src={item.image} className="w-10 h-10 rounded-lg object-cover bg-slate-100 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-800 truncate">{item.name}</p>
                  <p className="text-slate-400">{[item.color, item.variant].filter(Boolean).join(' · ')}</p>
                </div>
                <span className="shrink-0 text-slate-600">{item.quantity} × {money(item.price)}</span>
              </li>
            ))}
          </ul>
          <footer className="flex flex-wrap justify-end gap-x-5 gap-y-1 text-slate-500">
            <span>{t('seller.revenue')}: <strong className="text-slate-900">{money(order.total)}</strong></span>
            <span>{t('seller.payout')}: <strong className="text-emerald-700">{money(order.payout)}</strong></span>
          </footer>
        </article>
      ))}
      <Pager page={page} totalPages={data.totalPages} onChange={setPage} />
    </div>
  );
};

export default SellerOrders;
