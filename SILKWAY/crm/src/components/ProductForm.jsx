import { useState } from 'react';
import { EMPTY_TEXTS, textsOf, textsToPayload } from '../lib/productTexts';
import { input, plainButton, primaryButton } from '../lib/ui';
import Field from './Field';
import ImageUploader from './ImageUploader';
import Modal from './Modal';

const lines = (text) => text.split('\n').map((v) => v.trim()).filter(Boolean);
const numberOrNull = (value) => (value === '' ? null : Math.round(Number(value)));

const toForm = (product, categories, warehouses) => ({
  sku: product?.sku ?? '',
  categoryId: product?.categoryId ?? categories[0]?.id ?? '',
  warehouseId: product?.warehouseId ?? warehouses[0]?.id ?? '',
  price: String(product?.price ?? ''),
  oldPrice: String(product?.oldPrice ?? ''),
  stock: String(product?.stock ?? 0),
  badge: product?.badge ?? '',
  deliveryDays: product?.deliveryDays ?? '1-2 kun',
  images: product?.images ?? [],
  variants: (product?.variants ?? []).join('\n'),
  isActive: product?.isActive ?? true,
});

/** product: null bo'lsa yangi mahsulot. onSave(payload) -> saqlandimi */
const ProductForm = ({ product, categories, warehouses, languages, baseLanguage, isSaving, onSave, onClose }) => {
  const [form, setForm] = useState(() => toForm(product, categories, warehouses));
  const [texts, setTexts] = useState(() => (product ? textsOf(product, baseLanguage) : {}));
  const [lang, setLang] = useState(baseLanguage);
  const [isUploading, setIsUploading] = useState(false);
  const current = texts[lang] ?? EMPTY_TEXTS;
  const setImages = (update) => setForm((f) => ({ ...f, images: update(f.images) }));

  const bind = (key) => ({ value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }), className: input });
  const bindText = (key) => ({
    value: current[key],
    onChange: (e) => setTexts({ ...texts, [lang]: { ...current, [key]: e.target.value } }),
    className: input,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = textsToPayload({ [baseLanguage]: EMPTY_TEXTS, ...texts }, baseLanguage);
    if (!payload.name) {
      setLang(baseLanguage);
      return;
    }
    const { sku, ...rest } = form;
    const stock = numberOrNull(form.stock) ?? 0;
    const saved = await onSave({
      ...payload,
      ...rest,
      description: payload.description || payload.name,
      price: numberOrNull(form.price),
      oldPrice: numberOrNull(form.oldPrice),
      badge: form.badge.trim() || null,
      variants: lines(form.variants),
      stock,
      ...(sku.trim() && { sku: sku.trim() }),
      // Tahrirlash paytida sotuv bo'lgan bo'lishi mumkin: tegilmagan qoldiq qayta yozilmaydi
      ...(product && stock === product.stock && { stock: undefined }),
    });
    if (saved) onClose();
  };

  return (
    <Modal wide title={product ? 'Mahsulotni tahrirlash' : 'Yangi mahsulot'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="flex flex-wrap gap-1 bg-slate-100 p-1 rounded-xl">
          {languages.map((l) => (
            <button
              key={l.code}
              type="button"
              onClick={() => setLang(l.code)}
              className={`px-3 py-1.5 rounded-lg font-bold ${lang === l.code ? 'bg-white text-brand-600' : 'text-slate-600'}`}
            >
              {l.flag} {l.name}{texts[l.code]?.name.trim() ? ' ✓' : ''}
            </button>
          ))}
        </div>
        <Field label={`Nomi${lang === baseLanguage ? ' *' : ''}`}><input required={lang === baseLanguage} {...bindText('name')} /></Field>
        <Field label="Tavsif"><textarea rows="3" {...bindText('description')} /></Field>
        <Field label="Xususiyatlar (har qatorda «Nomi: qiymati»)"><textarea rows="3" placeholder="Batareya: 1800 mAh" {...bindText('specs')} /></Field>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-100">
          <Field label="Toifa">
            <select required {...bind('categoryId')}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          </Field>
          <Field label="Ombor">
            <select required {...bind('warehouseId')}>
              {warehouses.filter((w) => w.isActive || w.id === form.warehouseId).map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
          </Field>
          <Field label="Qoldiq (dona)"><input type="number" min="0" step="1" required {...bind('stock')} /></Field>
          <Field label="Narxi (so‘m) *"><input type="number" min="1" step="1" required {...bind('price')} /></Field>
          <Field label="Eski narxi (so‘m)"><input type="number" min="1" step="1" {...bind('oldPrice')} /></Field>
          <Field label="Yetkazish muddati"><input required maxLength={60} {...bind('deliveryDays')} /></Field>
          <Field label="SKU"><input maxLength={60} placeholder="Avtomatik" {...bind('sku')} /></Field>
          <Field label="Belgi"><input maxLength={60} placeholder="Yangi" {...bind('badge')} /></Field>
          <label className="flex items-center gap-2 font-bold text-slate-700 pt-5">
            <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="w-4 h-4 accent-brand-500" />
            Saytda ko‘rinadi
          </label>
        </div>
        <ImageUploader images={form.images} onChange={setImages} onBusy={setIsUploading} />
        <Field label="Variantlar (har qatorda bittadan)"><textarea rows="2" placeholder="8/256 GB" {...bind('variants')} /></Field>
        <div className="flex gap-3">
          <button type="submit" disabled={isSaving || isUploading} className={`${primaryButton} flex-1`}>Saqlash</button>
          <button type="button" onClick={onClose} className={`${plainButton} flex-1`}>Bekor qilish</button>
        </div>
      </form>
    </Modal>
  );
};

export default ProductForm;
