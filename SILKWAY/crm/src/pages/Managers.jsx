import { useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { FiEdit2 } from 'react-icons/fi';
import { formatDateTime } from '../lib/format';
import { useRun } from '../hooks/useRun';
import { adminService } from '../services/adminService';
import QueryState from '../components/QueryState';
import { card, input, plainButton, primaryButton, toggle } from '../lib/ui';

const EMPTY = { name: '', phone: '', password: '' };

const Managers = () => {
  const { run, isSaving } = useRun();
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [activity, setActivity] = useState({ userId: '', page: 1 });

  const query = useQuery({ queryKey: ['managers'], queryFn: adminService.getManagers, staleTime: 0 });
  const activityQuery = useQuery({
    queryKey: ['activity', activity],
    queryFn: () => adminService.getActivity(activity),
    placeholderData: keepPreviousData,
    staleTime: 0,
  });

  const reset = () => {
    setForm(EMPTY);
    setEditingId(null);
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    const { password, ...rest } = form;
    const data = { ...rest, ...(password && { password }) };
    const saved = editingId
      ? await run(() => adminService.updateManager(editingId, data), 'Menejer yangilandi')
      : await run(() => adminService.createManager(data), 'Menejer qo‘shildi');
    if (saved) reset();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
      <div className={`${card} space-y-5`}>
        <div>
          <h2 className="text-base font-extrabold text-primary-900">Menejerlar</h2>
          <p className="text-[11px] text-slate-500 mt-1">
            Menejer buyurtma, mahsulot, ombor, kuryer va mijozlar bilan ishlaydi. Moliya, tariflar, tillar va xodimlarni ko‘rmaydi.
          </p>
        </div>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ism familiya" className={input} />
          <input required type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+998 90 123 45 67" className={input} />
          <input
            type="password"
            autoComplete="new-password"
            minLength={6}
            required={!editingId}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder={editingId ? 'Yangi parol (ixtiyoriy)' : 'Parol (kamida 6 belgi)'}
            className={input}
          />
          <div className="flex gap-2">
            <button type="submit" disabled={isSaving} className={primaryButton}>{editingId ? 'Saqlash' : 'Menejer qo‘shish'}</button>
            {editingId && <button type="button" onClick={reset} className={plainButton}>Bekor</button>}
          </div>
        </form>

        <QueryState query={query}>
          {(managers) => (
            <div className="space-y-2.5">
              {managers.length === 0 && <p className="text-xs text-slate-500">Hali menejer yo‘q</p>}
              {managers.map((m) => (
                <div key={m.id} className="p-3.5 rounded-2xl border border-slate-200/80 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-bold text-primary-900">{m.name}</p>
                    <p className="text-[11px] text-slate-500">{m.phone}</p>
                    <p className="text-[11px] text-slate-400">
                      {m.lastActionAt ? `${m.actionsCount} ta amal, oxirgisi ${formatDateTime(m.lastActionAt)}` : 'Hali amal bajarmagan'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() => run(() => adminService.updateManager(m.id, { isActive: !m.isActive }))}
                      className={toggle(m.isActive)}
                    >
                      {m.isActive ? 'Faol' : 'Nofaol'}
                    </button>
                    <button
                      type="button"
                      aria-label="Menejerni tahrirlash"
                      onClick={() => {
                        setEditingId(m.id);
                        setForm({ name: m.name, phone: m.phone, password: '' });
                      }}
                      className="p-2 text-slate-400 hover:text-brand-600 rounded-lg hover:bg-brand-50"
                    >
                      <FiEdit2 />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </QueryState>
      </div>

      <div className={`${card} space-y-4`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-extrabold text-primary-900">Xodimlar amallari</h2>
          <select
            value={activity.userId}
            onChange={(e) => setActivity({ userId: e.target.value, page: 1 })}
            aria-label="Xodim bo‘yicha filtr"
            className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-600 outline-none"
          >
            <option value="">Hammasi</option>
            {(query.data ?? []).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </div>
        <QueryState query={activityQuery}>
          {({ items, page, totalPages }) => (
            <div className="space-y-2 text-xs">
              {items.length === 0 && <p className="text-slate-500">Hali amal yo‘q</p>}
              {items.map((a) => (
                <div key={a.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <p className="text-slate-800 break-words">{a.action}</p>
                  <p className="text-[11px] text-slate-400">{a.userName} • {formatDateTime(a.createdAt)}</p>
                </div>
              ))}
              {totalPages > 1 && (
                <div className="flex items-center justify-between pt-2">
                  <button type="button" disabled={page <= 1} onClick={() => setActivity({ ...activity, page: page - 1 })} className={plainButton}>‹ Oldingi</button>
                  <span className="text-slate-500">{page} / {totalPages}</span>
                  <button type="button" disabled={page >= totalPages} onClick={() => setActivity({ ...activity, page: page + 1 })} className={plainButton}>Keyingi ›</button>
                </div>
              )}
            </div>
          )}
        </QueryState>
      </div>
    </div>
  );
};

export default Managers;
