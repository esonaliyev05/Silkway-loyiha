import { useState } from 'react';

const EMPTY = { code: '', name: '', flag: '' };
const inputClass =
  'px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-brand-500 min-w-0';

const LanguagesPanel = ({ languages, baseLanguage, isSaving, onCreate, onToggle }) => {
  const [form, setForm] = useState(EMPTY);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { flag, ...rest } = form;
    if (await onCreate({ ...rest, ...(flag.trim() && { flag }) })) setForm(EMPTY);
  };

  return (
    <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-subtle space-y-5">
      <div>
        <h2 className="text-base font-extrabold text-primary-900">Tillar</h2>
        <p className="text-[11px] text-slate-500 mt-1">
          Yangi til mahsulot va toifalar uchun ishlaydi. Tugma va menyu matnlari tarjimasi bo‘lmasa, o‘zbekcha chiqadi.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-[4rem_4rem_1fr_auto] gap-2">
        <input
          required
          maxLength={3}
          value={form.code}
          onChange={(e) => setForm({ ...form, code: e.target.value })}
          placeholder="tr"
          aria-label="Til kodi"
          className={inputClass}
        />
        <input
          maxLength={16}
          value={form.flag}
          onChange={(e) => setForm({ ...form, flag: e.target.value })}
          placeholder="🇹🇷"
          aria-label="Bayroq"
          className={inputClass}
        />
        <input
          required
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="Til nomi (Türkçe)"
          className={inputClass}
        />
        <button
          type="submit"
          disabled={isSaving}
          className="px-4 py-2.5 bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold rounded-xl btn-press"
        >
          Til qo‘shish
        </button>
      </form>

      <div className="space-y-2.5">
        {languages.map((lang) => (
          <div key={lang.code} className="p-3.5 rounded-2xl border border-slate-200/80 flex items-center justify-between gap-3 text-xs">
            <p className="font-bold text-primary-900">
              {lang.flag} {lang.name} <span className="text-slate-400 font-medium">{lang.code}</span>
            </p>
            <button
              type="button"
              onClick={() => onToggle(lang)}
              disabled={isSaving || lang.code === baseLanguage}
              className={`px-3 py-1 rounded-lg font-bold text-[11px] ${
                lang.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
              }`}
            >
              {lang.code === baseLanguage ? 'Asosiy' : lang.isActive ? 'Faol' : 'Nofaol'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LanguagesPanel;
