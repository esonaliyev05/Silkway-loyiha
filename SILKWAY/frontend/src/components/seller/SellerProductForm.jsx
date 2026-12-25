import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLanguages } from '../../hooks/useLanguages';
import { EMPTY_TEXTS, textsOf, textsToPayload } from '../../lib/productTexts';
import { input, plainButton, primaryButton } from '../../lib/ui';
import Field from '../Field';
import Modal from '../Modal';
import ImageUploader from './ImageUploader';

const BASE_LANGUAGE = 'uz';
const lines = (text) => text.split('\n').map((v) => v.trim()).filter(Boolean);
const numberOrNull = (value) => (value === '' ? null : Math.round(Number(value)));

/** product: null bo'lsa yangi mahsulot. onSave(payload) -> saqlandimi */
const SellerProductForm = ({ product, categories, warehouses, isSaving, onSave, onClose }) => {
  const { t } = useTranslation();
  const { languages } = useLanguages();
  const [lang, setLang] = useState(BASE_LANGUAGE);
  const [texts, setTexts] = useState(() => (product ? textsOf(product, BASE_LANGUAGE) : {}));
  const [form, setForm] = useState(() => ({
    sku: product?.sku ?? '',
    categoryId: product?.categoryId ?? categories[0]?.id ?? '',
    warehouseId: product?.warehouseId ?? warehouses[0]?.id ?? '',
    price: String(product?.price ?? ''),
    oldPrice: String(product?.oldPrice ?? ''),
    stock: String(product?.stock ?? 0),
    images: product?.images ?? [],
    variants: (product?.variants ?? []).join('\n'),
    isActive: product?.isActive ?? true,
  }));
  const [isUploading, setIsUploading] = useState(false);
  const current = texts[lang] ?? EMPTY_TEXTS;
  const setImages = (update) => setForm((f) => ({ ...f, images: update(f.images) }));
  // Yopilgan ombordagi mahsulot tahrirlanganda ham o'z ombori ko'rinib tursin
  const warehouseOptions =
    product && !warehouses.some((w) => w.id === product.warehouseId)
      ? [{ id: product.warehouseId, name: product.warehouseName }, ...warehouses]
      : warehouses;

  const bind = (key) => ({ value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }), className: input });
  const bindText = (key) => ({
    value: current[key],
    onChange: (e) => setTexts({ ...texts, [lang]: { ...current, [key]: e.target.value } }),
    className: input,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = textsToPayload({ [BASE_LANGUAGE]: EMPTY_TEXTS, ...texts }, BASE_LANGUAGE);
    if (!payload.name) {
      setLang(BASE_LANGUAGE);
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
      variants: lines(form.variants),
      ...(sku.trim() && { sku: sku.trim() }),
      // Tahrirlash paytida sotuv bo'lgan bo'lishi mumkin: tegilmagan qoldiq qayta yozilmaydi
      stock: product && stock === product.stock ? undefined : stock,
    });
    if (saved) onClose();
  };

  const required = lang === BASE_LANGUAGE;
  return (
    <Modal title={t(product ? 'seller.edit' : 'seller.add')} onClose={onClose}>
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
        <Field label={`${t('seller.name')}${required ? ' *' : ''}`}><input required={required} maxLength={300} {...bindText('name')} /></Field>
        <Field label={t('product.description')}><textarea rows="3" {...bindText('description')} /></Field>
        <Field label={t('seller.specs')}><textarea rows="3" {...bindText('specs')} /></Field>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-100">
          <Field label={t('catalog.category')}>
            <select required {...bind('categoryId')}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          </Field>
          <Field label={t('catalog.warehouse')}>
            <select required {...bind('warehouseId')}>{warehouseOptions.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select>
          </Field>
          <Field label={t('seller.stock')}><input type="number" min="0" step="1" required {...bind('stock')} /></Field>
          <Field label={`${t('seller.price')} (${t('common.som')}) *`}><input type="number" min="1" step="1" required {...bind('price')} /></Field>
          <Field label={t('seller.oldPrice')}><input type="number" min="1" step="1" {...bind('oldPrice')} /></Field>
          <Field label="SKU"><input maxLength={60} placeholder={t('seller.auto')} {...bind('sku')} /></Field>
        </div>
        <ImageUploader images={form.images} onChange={setImages} onBusy={setIsUploading} />
        <Field label={t('seller.variants')}><textarea rows="2" {...bind('variants')} /></Field>
        <label className="flex items-center gap-2 font-bold text-slate-700">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            className="w-4 h-4 accent-brand-500"
          />
          {t('seller.visible')}
        </label>
        <div className="flex gap-3">
          <button type="submit" disabled={isSaving || isUploading} className={`${primaryButton} flex-1`}>{t('common.save')}</button>
          <button type="button" onClick={onClose} className={`${plainButton} flex-1`}>{t('common.cancel')}</button>
        </div>
      </form>
    </Modal>
  );
};

export default SellerProductForm;
