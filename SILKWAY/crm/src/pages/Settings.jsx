import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FiX } from 'react-icons/fi';
import Field from '../components/Field';
import LanguagesPanel from '../components/LanguagesPanel';
import QueryState from '../components/QueryState';
import { useRun } from '../hooks/useRun';
import { card, input, plainButton, primaryButton } from '../lib/ui';
import { adminService } from '../services/adminService';

const toForm = ({ rules, ...d }) => ({
  baseFee: String(d.baseFee),
  freeFrom: String(d.freeFrom),
  profitMarginPercent: String(d.profitMarginPercent),
  sellerCommissionPercent: String(d.sellerCommissionPercent),
  rules: rules.map((r) => ({ region: r.region, fee: String(r.fee), freeFrom: r.freeFrom === null ? '' : String(r.freeFrom) })),
});
const whole = (value) => Math.round(Number(value));

const DeliveryForm = ({ delivery }) => {
  const { run, isSaving } = useRun();
  const [form, setForm] = useState(() => toForm(delivery));
  const free = delivery.regions.filter((r) => !form.rules.some((rule) => rule.region === r));

  const number = (key, props) => (
    <input type="number" min="0" required {...props} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className={input} />
  );
  const setRule = (index, patch) => setForm({ ...form, rules: form.rules.map((r, i) => (i === index ? { ...r, ...patch } : r)) });

  const handleSubmit = (e) => {
    e.preventDefault();
    run(() => adminService.updateDelivery({
      baseFee: whole(form.baseFee),
      freeFrom: whole(form.freeFrom),
      profitMarginPercent: Number(form.profitMarginPercent),
      sellerCommissionPercent: Number(form.sellerCommissionPercent),
      rules: form.rules.map((r) => ({ region: r.region, fee: whole(r.fee), freeFrom: r.freeFrom === '' ? null : whole(r.freeFrom) })),
    }), 'Tariflar saqlandi');
  };

  return (
    <form onSubmit={handleSubmit} className={`${card} space-y-5 text-xs`}>
      <h2 className="text-base font-extrabold text-primary-900">Yetkazish tariflari</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Field label="Asosiy yetkazish narxi (so‘m)">{number('baseFee', { step: 1 })}</Field>
        <Field label="Shu summadan bepul (so‘m)">{number('freeFrom', { step: 1 })}</Field>
      </div>

      <div className="space-y-2">
        <p className="font-bold text-slate-700">Viloyatlar bo‘yicha alohida narx</p>
        <p className="text-[11px] text-slate-500">Ro‘yxatda yo‘q viloyatga asosiy narx amal qiladi.</p>
        {form.rules.map((rule, i) => (
          <div key={rule.region} className="grid grid-cols-[1fr_1fr_auto] sm:grid-cols-[1.4fr_1fr_1fr_auto] gap-2 items-center">
            <span className="font-bold text-primary-900 col-span-3 sm:col-span-1">{rule.region}</span>
            <input type="number" min="0" step="1" required aria-label={`${rule.region}: narx`} placeholder="Narx" value={rule.fee} onChange={(e) => setRule(i, { fee: e.target.value })} className={input} />
            <input type="number" min="0" step="1" aria-label={`${rule.region}: bepul chegarasi`} placeholder="Bepul: umumiy" value={rule.freeFrom} onChange={(e) => setRule(i, { freeFrom: e.target.value })} className={input} />
            <button type="button" aria-label={`${rule.region} tarifini olib tashlash`} onClick={() => setForm({ ...form, rules: form.rules.filter((r) => r !== rule) })} className={plainButton}><FiX /></button>
          </div>
        ))}
        {free.length > 0 && (
          <select
            value=""
            aria-label="Viloyat qo‘shish"
            onChange={(e) => setForm({ ...form, rules: [...form.rules, { region: e.target.value, fee: form.baseFee, freeFrom: '' }] })}
            className={input}
          >
            <option value="">+ Viloyat qo‘shish...</option>
            {free.map((r) => <option key={r}>{r}</option>)}
          </select>
        )}
      </div>

      <div className="space-y-2 pt-4 border-t border-slate-100">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Field label="Silkway mahsulotidan foyda (%)">{number('profitMarginPercent', { max: 100, step: 0.1 })}</Field>
          <Field label="Sotuvchidan komissiya (%)">{number('sellerCommissionPercent', { max: 100, step: 0.1 })}</Field>
        </div>
        <p className="text-[11px] text-slate-500">Foizlar faqat yangi buyurtmalarga ta’sir qiladi.</p>
      </div>
      <button type="submit" disabled={isSaving} className={primaryButton}>Saqlash</button>
    </form>
  );
};

const Settings = () => {
  const { run, isSaving } = useRun();
  const deliveryQuery = useQuery({ queryKey: ['delivery'], queryFn: adminService.getDelivery, staleTime: 0 });
  const languagesQuery = useQuery({ queryKey: ['languages'], queryFn: adminService.getLanguages, staleTime: 0 });
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
      <QueryState query={deliveryQuery}>{(delivery) => <DeliveryForm delivery={delivery} />}</QueryState>
      <QueryState query={languagesQuery}>
        {({ items, baseLanguage }) => (
          <LanguagesPanel
            languages={items}
            baseLanguage={baseLanguage}
            isSaving={isSaving}
            onCreate={(data) => run(() => adminService.createLanguage(data), 'Til qo‘shildi')}
            onToggle={(lang) => run(() => adminService.updateLanguage(lang.code, { isActive: !lang.isActive }))}
          />
        )}
      </QueryState>
    </div>
  );
};

export default Settings;
