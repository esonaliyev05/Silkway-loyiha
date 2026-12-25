import { useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { formatDateTime } from '../lib/format';
import { adminService } from '../services/adminService';
import QueryState from './QueryState';
import { card, plainButton } from '../lib/ui';

const REASONS = { created: 'Yangi mahsulot', adjustment: 'Qo‘lda o‘zgartirildi', order: 'Buyurtma', cancelled: 'Bekor qilindi, qaytdi' };

const StockHistoryPanel = ({ products }) => {
  const [filter, setFilter] = useState({ productId: '', page: 1 });
  const query = useQuery({
    queryKey: ['movements', filter],
    queryFn: () => adminService.getStockMovements(filter),
    placeholderData: keepPreviousData,
    staleTime: 0,
  });

  return (
    <div className={`${card} space-y-4`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-extrabold text-primary-900">Ombor harakati tarixi</h2>
        <select
          value={filter.productId}
          onChange={(e) => setFilter({ productId: e.target.value, page: 1 })}
          aria-label="Mahsulot bo‘yicha filtr"
          className="max-w-xs px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600 outline-none"
        >
          <option value="">Barcha mahsulotlar</option>
          {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>
      <QueryState query={query}>
        {({ items, page, totalPages }) => (
          <>
            {items.length === 0 && <p className="text-xs text-slate-500">Hali harakat yo‘q</p>}
            <div className="divide-y divide-slate-100 text-xs">
              {items.map((m) => (
                <div key={m.id} className="py-2.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-bold text-primary-900 truncate">{m.productName}</p>
                    <p className="text-[11px] text-slate-500">
                      {[REASONS[m.reason], m.orderNumber, m.userName ?? 'Telegram', formatDateTime(m.createdAt)].filter(Boolean).join(' • ')}
                    </p>
                  </div>
                  <p className="shrink-0 text-right">
                    <strong className={m.delta > 0 ? 'text-emerald-600' : 'text-rose-600'}>{m.delta > 0 ? `+${m.delta}` : m.delta}</strong>
                    <span className="block text-[11px] text-slate-400">qoldi: {m.stockAfter}</span>
                  </p>
                </div>
              ))}
            </div>
            {totalPages > 1 && (
              <div className="flex items-center justify-between text-xs">
                <button type="button" disabled={page <= 1} onClick={() => setFilter({ ...filter, page: page - 1 })} className={plainButton}>‹ Oldingi</button>
                <span className="text-slate-500">{page} / {totalPages}</span>
                <button type="button" disabled={page >= totalPages} onClick={() => setFilter({ ...filter, page: page + 1 })} className={plainButton}>Keyingi ›</button>
              </div>
            )}
          </>
        )}
      </QueryState>
    </div>
  );
};

export default StockHistoryPanel;
