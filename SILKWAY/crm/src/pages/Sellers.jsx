import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Field from '../components/Field';
import Modal from '../components/Modal';
import QueryState from '../components/QueryState';
import { useRun } from '../hooks/useRun';
import { formatDate } from '../lib/format';
import { isBoss } from '../lib/roles';
import { card, input, money, plainButton, primaryButton } from '../lib/ui';
import { adminService } from '../services/adminService';
import { useAuthStore } from '../store/useAuthStore';

const STATUSES = {
  pending: { label: 'Ariza kutilmoqda', color: 'bg-amber-50 text-amber-700' },
  approved: { label: 'Faol', color: 'bg-emerald-50 text-emerald-700' },
  rejected: { label: 'Rad etilgan', color: 'bg-slate-100 text-slate-600' },
  blocked: { label: 'Bloklangan', color: 'bg-rose-50 text-rose-700' },
};
const ORDER = Object.keys(STATUSES);
const EMPTY = { name: '', phone: '', password: '', shopName: '', description: '' };

const SellerForm = ({ onClose }) => {
  const { run, isSaving } = useRun();
  const [form, setForm] = useState(EMPTY);
  const bind = (key) => ({ value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }), className: input });
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (await run(() => adminService.createSeller(form), 'Sotuvchi qo‘shildi')) onClose();
  };
  return (
    <Modal title="Yangi sotuvchi" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3">
        <Field label="Do‘kon nomi"><input required minLength={2} maxLength={100} {...bind('shopName')} /></Field>
        <Field label="Ism familiya"><input required minLength={2} maxLength={100} {...bind('name')} /></Field>
        <Field label="Telefon"><input required type="tel" placeholder="+998 90 123 45 67" {...bind('phone')} /></Field>
        <Field label="Parol (kamida 6 belgi)"><input required type="password" autoComplete="new-password" minLength={6} {...bind('password')} /></Field>
        <Field label="Do‘kon haqida"><textarea rows="2" maxLength={1000} {...bind('description')} /></Field>
        <button type="submit" disabled={isSaving} className={`${primaryButton} w-full`}>Qo‘shish</button>
      </form>
    </Modal>
  );
};

/** Rad etish va bloklash: sabab sotuvchiga ko'rinadi */
const ReasonForm = ({ seller, status, onClose }) => {
  const { run, isSaving } = useRun();
  const [note, setNote] = useState('');
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (await run(() => adminService.updateSeller(seller.id, { status, note }), `${seller.shopName}: ${STATUSES[status].label}`)) onClose();
  };
  return (
    <Modal title={`${seller.shopName}: ${status === 'blocked' ? 'bloklash' : 'rad etish'}`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3">
        {status === 'blocked' && <p className="text-slate-600">Do‘kon mahsulotlari saytdan yashiriladi va sotilmaydi.</p>}
        <Field label="Sabab (sotuvchi ko‘radi)"><textarea required rows="3" maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} className={input} /></Field>
        <button type="submit" disabled={isSaving} className={`${primaryButton} w-full`}>Tasdiqlash</button>
      </form>
    </Modal>
  );
};

const Sellers = () => {
  const boss = useAuthStore((s) => isBoss(s.user));
  const { run, isSaving } = useRun();
  const [isAdding, setIsAdding] = useState(false);
  const [decision, setDecision] = useState(null); // { seller, status }
  const query = useQuery({ queryKey: ['sellers'], queryFn: adminService.getSellers, staleTime: 0 });
  const approve = (s) => run(() => adminService.updateSeller(s.id, { status: 'approved', note: null }), `${s.shopName} tasdiqlandi`);

  return (
    <div className={`${card} space-y-4`}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-slate-500">{boss ? 'Tasdiqlangan do‘kon mahsulotlari saytda ko‘rinadi.' : 'Arizalarni boss tasdiqlaydi.'}</p>
        {boss && <button type="button" onClick={() => setIsAdding(true)} className={primaryButton}>Sotuvchi qo‘shish</button>}
      </div>
      <QueryState query={query}>
        {(sellers) => (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sellers.length === 0 && <p className="text-xs text-slate-500">Hali sotuvchi yo‘q</p>}
            {[...sellers].sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status)).map((s) => (
              <article key={s.id} className="p-4 rounded-2xl border border-slate-200/80 space-y-2 text-xs">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-extrabold text-sm text-primary-900">{s.shopName}</p>
                    <p className="text-slate-500">{s.name} • <a href={`tel:${s.phone.replace(/\s/g, '')}`} className="hover:text-brand-600">{s.phone}</a></p>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold whitespace-nowrap ${STATUSES[s.status].color}`}>{STATUSES[s.status].label}</span>
                </div>
                {s.description && <p className="text-slate-600">{s.description}</p>}
                {s.note && <p className="text-rose-600">Sabab: {s.note}</p>}
                <p className="text-slate-500">
                  Mahsulot: <strong>{s.productsCount}</strong> • Buyurtma: <strong>{s.ordersCount}</strong> • Savdo: <strong>{money(s.revenue)}</strong> • {formatDate(s.createdAt)}
                </p>
                {boss && (
                  <div className="flex gap-2 pt-1">
                    {s.status !== 'approved' && <button type="button" disabled={isSaving} onClick={() => approve(s)} className={primaryButton}>{s.status === 'blocked' ? 'Blokdan chiqarish' : 'Tasdiqlash'}</button>}
                    {s.status === 'pending' && <button type="button" onClick={() => setDecision({ seller: s, status: 'rejected' })} className={plainButton}>Rad etish</button>}
                    {s.status === 'approved' && <button type="button" onClick={() => setDecision({ seller: s, status: 'blocked' })} className={plainButton}>Bloklash</button>}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </QueryState>
      {isAdding && <SellerForm onClose={() => setIsAdding(false)} />}
      {decision && <ReasonForm {...decision} onClose={() => setDecision(null)} />}
    </div>
  );
};

export default Sellers;
