import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FiEdit2, FiSearch } from 'react-icons/fi';
import QueryState from '../components/QueryState';
import { useRun } from '../hooks/useRun';
import { adminService } from '../services/adminService';
import { card, input, money, primaryButton, TIERS } from '../lib/ui';

const TIER_COLORS = {
  Standard: 'bg-slate-100 text-slate-600',
  Silver: 'bg-slate-200 text-slate-700',
  Gold: 'bg-amber-100 text-amber-700',
  Platinum: 'bg-indigo-100 text-indigo-700',
};

const CustomerTable = ({ customers }) => {
  const { run, isSaving } = useRun();
  const [search, setSearch] = useState('');
  // Tahrirlanayotgan mijoz: { id, tier, adminNote }
  const [draft, setDraft] = useState(null);

  const q = search.trim().toLowerCase();
  const digits = q.replace(/\D/g, '');
  const visible = customers.filter(
    (c) => !q || c.name.toLowerCase().includes(q) || (digits && c.phone.replace(/\D/g, '').includes(digits))
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { id, ...data } = draft;
    if (await run(() => adminService.updateCustomer(id, data), 'Mijoz yangilandi')) setDraft(null);
  };

  return (
    <div className={`${card} space-y-4`}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2 className="text-base font-extrabold text-primary-900">Mijozlar</h2>
        <div className="relative sm:w-72">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Ism yoki telefon..." className={`${input} pl-9`} />
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-100 text-slate-400 uppercase text-[10px]">
              <th className="py-2.5 pr-4">Ism familiya</th>
              <th className="py-2.5 pr-4">Telefon</th>
              <th className="py-2.5 pr-4">Shahar</th>
              <th className="py-2.5 pr-4">Daraja</th>
              <th className="py-2.5 pr-4">Buyurtmalar</th>
              <th className="py-2.5 pr-4">Jami summa</th>
              <th className="py-2.5 pr-4">Ichki izoh</th>
              <th className="py-2.5" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {visible.map((c) => (
              <tr key={c.id}>
                <td className="py-3 pr-4 font-bold text-primary-900">{c.name}</td>
                <td className="py-3 pr-4 text-slate-600 whitespace-nowrap">
                  <a href={`tel:${c.phone.replace(/\s/g, '')}`} className="hover:text-brand-600">{c.phone}</a>
                  {c.email && <p className="text-[11px] text-slate-400">{c.email}</p>}
                </td>
                <td className="py-3 pr-4 text-slate-600">{c.city}</td>
                <td className="py-3 pr-4">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${TIER_COLORS[c.tier] ?? TIER_COLORS.Standard}`}>{c.tier}</span>
                </td>
                <td className="py-3 pr-4 font-bold">{c.ordersCount}</td>
                <td className="py-3 pr-4 font-bold text-brand-600 whitespace-nowrap">{money(c.totalSpent)}</td>
                <td className="py-3 pr-4 text-slate-500 max-w-[220px] truncate" title={c.adminNote ?? ''}>{c.adminNote}</td>
                <td className="py-3 text-right">
                  <button
                    type="button"
                    aria-label="Mijozni tahrirlash"
                    onClick={() => setDraft({ id: c.id, tier: TIERS.includes(c.tier) ? c.tier : 'Standard', adminNote: c.adminNote ?? '' })}
                    className="p-2 rounded-lg bg-slate-100 hover:bg-brand-50 text-slate-600 hover:text-brand-600"
                  >
                    <FiEdit2 />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {draft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60" onClick={() => setDraft(null)}>
          <form onSubmit={handleSubmit} onClick={(e) => e.stopPropagation()} className="bg-white rounded-3xl max-w-md w-full p-6 space-y-3 text-xs">
            <h3 className="font-extrabold text-base text-primary-900">{customers.find((c) => c.id === draft.id)?.name}</h3>
            <label className="block space-y-1">
              <span className="font-bold text-slate-700">Daraja</span>
              <select value={draft.tier} onChange={(e) => setDraft({ ...draft, tier: e.target.value })} className={input}>
                {TIERS.map((tier) => <option key={tier}>{tier}</option>)}
              </select>
            </label>
            <label className="block space-y-1">
              <span className="font-bold text-slate-700">Ichki izoh (mijoz ko‘rmaydi)</span>
              <textarea rows="4" maxLength={2000} value={draft.adminNote} onChange={(e) => setDraft({ ...draft, adminNote: e.target.value })} className={input} />
            </label>
            <div className="flex gap-3">
              <button type="submit" disabled={isSaving} className={`${primaryButton} flex-1`}>Saqlash</button>
              <button type="button" onClick={() => setDraft(null)} className="flex-1 bg-slate-100 text-slate-700 font-bold rounded-xl">Bekor qilish</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

const Customers = () => {
  const query = useQuery({ queryKey: ['customers'], queryFn: adminService.getCustomers, staleTime: 0 });
  return <QueryState query={query}>{(customers) => <CustomerTable customers={customers} />}</QueryState>;
};

export default Customers;
