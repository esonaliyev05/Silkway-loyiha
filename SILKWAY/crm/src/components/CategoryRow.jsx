import { useState } from 'react';
import { FiEdit2, FiTrash2 } from 'react-icons/fi';

const CategoryRow = ({ category, languages, baseLanguage, isSaving, onUpdate, onToggle, onDelete }) => {
  // null: tahrirlanmayapti; aks holda { uz: 'Sport', ru: 'Спорт', ... }
  const [names, setNames] = useState(null);

  const startEditing = () =>
    setNames({
      ...Object.fromEntries(Object.entries(category.translations).map(([code, { name }]) => [code, name ?? ''])),
      [baseLanguage]: category.name,
    });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { [baseLanguage]: name, ...others } = names;
    const translations = Object.fromEntries(Object.entries(others).map(([code, value]) => [code, { name: value }]));
    if (await onUpdate({ name, translations })) setNames(null);
  };

  return (
    <div className="p-3.5 rounded-2xl border border-slate-200/80 text-xs">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="font-bold text-primary-900">{category.name}</p>
          <p className="text-[11px] text-slate-400">{category.productsCount} ta mahsulot</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggle}
            disabled={isSaving}
            className={`px-3 py-1 rounded-lg font-bold text-[11px] ${
              !category.active ? 'bg-slate-100 text-slate-500' : 'bg-emerald-50 text-emerald-700'
            }`}
          >
            {!category.active ? 'Nofaol' : 'Faol'}
          </button>
          <button
            type="button"
            onClick={names ? () => setNames(null) : startEditing}
            aria-label="Nom va tarjimalar"
            title="Nom va tarjimalar"
            className="p-2 text-slate-400 hover:text-brand-600 rounded-lg hover:bg-brand-50"
          >
            <FiEdit2 />
          </button>
          <button
            type="button"
            onClick={onDelete}
            disabled={isSaving}
            aria-label="O‘chirish"
            className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
          >
            <FiTrash2 />
          </button>
        </div>
      </div>

      {names && (
        <form onSubmit={handleSubmit} className="mt-3 pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-2">
          {languages.map((lang) => (
            <label key={lang.code} className="space-y-1">
              <span className="font-bold text-slate-600">{lang.flag} {lang.name}</span>
              <input
                required={lang.code === baseLanguage}
                value={names[lang.code] ?? ''}
                onChange={(e) => setNames({ ...names, [lang.code]: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-brand-500"
              />
            </label>
          ))}
          <button
            type="submit"
            disabled={isSaving}
            className="sm:col-span-2 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-bold rounded-xl btn-press"
          >
            Saqlash
          </button>
        </form>
      )}
    </div>
  );
};

export default CategoryRow;
