import { useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { money } from '../lib/ui';
import { adminService } from '../services/adminService';
import QueryState from './QueryState';
import TrendChart from './TrendChart';

const RANGES = [7, 30, 90];
const sum = (items, field) => items.reduce((total, d) => total + d[field], 0);
const orders = (n) => `${n} ta`;

/** Buyurtmalar hammaga, tushum faqat bossga keladi (server ajratadi) */
const TrendCharts = () => {
  const [days, setDays] = useState(30);
  const query = useQuery({ queryKey: ['stats', days], queryFn: () => adminService.getStats(days), placeholderData: keepPreviousData, staleTime: 0 });
  return (
    <section aria-label="Kunlik ko‘rsatkichlar" className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {RANGES.map((n) => (
          <button key={n} type="button" aria-pressed={days === n} onClick={() => setDays(n)} className={`px-3 py-2 rounded-xl text-xs font-bold ${days === n ? 'bg-primary-900 text-white' : 'bg-white border border-slate-200 text-slate-600'}`}>
            {n} kun
          </button>
        ))}
        <p className="text-[11px] text-slate-500">Bekor qilingan va puli qaytarilganlar kirmaydi</p>
      </div>
      <QueryState query={query}>
        {({ items }) => {
          const hasRevenue = items[0].revenue !== undefined;
          return (
            <div className={`grid grid-cols-1 gap-6 ${hasRevenue ? 'lg:grid-cols-2' : ''}`}>
              <TrendChart title="Buyurtmalar" total={orders(sum(items, 'orders'))} items={items} field="orders" format={orders} color="#EA580C" isStale={query.isPlaceholderData} />
              {hasRevenue && <TrendChart title="Tushum" kind="area" total={money(sum(items, 'revenue'))} items={items} field="revenue" format={money} color="#2563EB" isStale={query.isPlaceholderData} />}
            </div>
          );
        }}
      </QueryState>
    </section>
  );
};

export default TrendCharts;
