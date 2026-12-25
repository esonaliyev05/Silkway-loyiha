import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FiEdit2 } from 'react-icons/fi';
import { useRun } from '../hooks/useRun';
import { adminService } from '../services/adminService';
import QueryState from '../components/QueryState';
import { card, input, plainButton, primaryButton, statusLabel, toggle, VEHICLES } from '../lib/ui';

const EMPTY = { name: '', phone: '', vehicle: 'car' };

const Couriers = () => {
  const { run, isSaving } = useRun();
  const query = useQuery({ queryKey: ['couriers'], queryFn: adminService.getCouriers, staleTime: 0 });
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);

  const reset = () => {
    setForm(EMPTY);
    setEditingId(null);
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    const saved = editingId
      ? await run(() => adminService.updateCourier(editingId, form), 'Kuryer yangilandi')
      : await run(() => adminService.createCourier(form), 'Kuryer qo‘shildi');
    if (saved) reset();
  };

  return (
    <div className={`${card} space-y-5`}>
      <h2 className="text-base font-extrabold text-primary-900">Kuryerlar</h2>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_10rem_auto] gap-2">
        <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Kuryer ismi" className={input} />
        <input required type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+998 90 123 45 67" className={input} />
        <select value={form.vehicle} onChange={(e) => setForm({ ...form, vehicle: e.target.value })} aria-label="Transport" className={input}>
          {Object.entries(VEHICLES).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
        <div className="flex gap-2">
          <button type="submit" disabled={isSaving} className={primaryButton}>{editingId ? 'Saqlash' : 'Kuryer qo‘shish'}</button>
          {editingId && <button type="button" onClick={reset} className={plainButton}>Bekor</button>}
        </div>
      </form>

      <QueryState query={query}>
        {(couriers) => (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {couriers.map((c) => (
              <div key={c.id} className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 space-y-3 text-xs">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-bold text-primary-900">{c.name}</p>
                    <p className="text-[11px] text-slate-500">{c.phone} • {VEHICLES[c.vehicle]}</p>
                    <p className="text-[11px] text-slate-500">Yo‘lda: {c.activeDeliveries.length} • Topshirgan: {c.deliveredCount}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() => run(() => adminService.updateCourier(c.id, { isActive: !c.isActive }))}
                      className={toggle(c.isActive)}
                    >
                      {c.isActive ? 'Faol' : 'Nofaol'}
                    </button>
                    <button
                      type="button"
                      aria-label="Kuryerni tahrirlash"
                      onClick={() => {
                        setEditingId(c.id);
                        setForm({ name: c.name, phone: c.phone, vehicle: c.vehicle });
                      }}
                      className="p-2 text-slate-400 hover:text-brand-600 rounded-lg hover:bg-brand-50"
                    >
                      <FiEdit2 />
                    </button>
                  </div>
                </div>
                {c.activeDeliveries.map((o) => (
                  <p key={o.orderNumber} className="pt-2 border-t border-slate-200/70 text-slate-600">
                    <strong>{o.orderNumber}</strong> • {statusLabel(o.status)} • {[o.region, o.city, o.address].filter(Boolean).join(', ')}
                  </p>
                ))}
              </div>
            ))}
          </div>
        )}
      </QueryState>
    </div>
  );
};

export default Couriers;
