import { useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { adminService } from '../services/adminService';
import QueryState from '../components/QueryState';
import { card, input, money } from '../lib/ui';

const SOURCES = { silkway: 'Silkway mahsulotlari', sellers: 'Sotuvchilar mahsulotlari' };

const Kpi = ({ title, value, note, color = 'text-primary-900' }) => (
  <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-subtle space-y-1">
    <p className="text-[11px] font-bold text-slate-400 uppercase">{title}</p>
    <p className={`text-lg sm:text-xl font-black ${color}`}>{value}</p>
    <p className="text-[11px] text-slate-500">{note}</p>
  </div>
);

const Table = ({ title, head, rows }) => (
  <div className={`${card} space-y-4`}>
    <h2 className="text-base font-extrabold text-primary-900">{title}</h2>
    {rows.length === 0 ? (
      <p className="text-xs text-slate-500">Bu davrda buyurtma yo‘q</p>
    ) : (
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-100 text-slate-400 uppercase text-[10px]">
              {head.map((h) => <th key={h} className="py-2.5 pr-4">{h}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map(([key, ...cells]) => (
              <tr key={key}>
                <td className="py-3 pr-4 font-bold text-primary-900">{key}</td>
                {cells.map((cell, i) => <td key={head[i + 1]} className="py-3 pr-4 text-slate-700">{cell}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </div>
);

const Finance = () => {
  const [range, setRange] = useState({ from: '', to: '' });
  const query = useQuery({
    queryKey: ['finance', range],
    queryFn: () => adminService.getFinance(range),
    placeholderData: keepPreviousData,
    staleTime: 0,
  });

  return (
    <div className="space-y-6">
      <div className={`${card} flex flex-wrap items-end gap-3 text-xs`}>
        {[['from', 'Boshlanish sanasi'], ['to', 'Tugash sanasi']].map(([key, label]) => (
          <label key={key} className="space-y-1">
            <span className="font-bold text-slate-700">{label}</span>
            <input type="date" value={range[key]} onChange={(e) => setRange({ ...range, [key]: e.target.value })} className={input} />
          </label>
        ))}
        <p className="text-[11px] text-slate-500 py-2.5">Bekor qilingan va puli qaytarilgan buyurtmalar kirmaydi</p>
      </div>
      <QueryState query={query}>
        {({ summary, sources, months }) => (
          <>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <Kpi title="Jami tushum" value={money(summary.revenue)} note={`${summary.orders} ta buyurtma`} />
              <Kpi title="Olingan avans" value={money(summary.advanceCollected)} note={`Kutilmoqda: ${money(summary.advanceDue)}`} color="text-emerald-600" />
              <Kpi title="Qoldiq to‘lov" value={money(summary.remainingDue)} note={`Olindi: ${money(summary.remainingCollected)}`} color="text-amber-600" />
              <Kpi
                title="Taxminiy foyda"
                value={money(summary.profit)}
                note={summary.profit ? 'Buyurtma paytidagi foyda foizi bo‘yicha' : 'Foyda foizini «Tariflar va tillar»da belgilang'}
                color="text-brand-600"
              />
            </div>
            <Table
              title="Silkway va sotuvchilar taqsimoti"
              head={['Manba', 'Buyurtmalar', 'Dona', 'Tovar summasi', 'Foyda / komissiya']}
              rows={sources.map((s) => [SOURCES[s.source], s.orders, s.items, money(s.goods), money(s.profit)])}
            />
            <Table
              title="Oylar bo‘yicha"
              head={['Oy', 'Buyurtmalar', 'Tushum', 'Taxminiy foyda']}
              rows={months.map((m) => [m.month, m.orders, money(m.revenue), money(m.profit)])}
            />
          </>
        )}
      </QueryState>
    </div>
  );
};

export default Finance;
