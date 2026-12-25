import { useState } from 'react';
import { Switch, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Button, Card, Chips, ErrorMessage, Field, Screen, styles, Txt } from '../components/ui';
import ImageUploader from '../components/ImageUploader';
import { FormSkeleton } from '../components/skeletons';
import { ActionOverlay } from '../components/Loader';
import { useRun } from '../hooks/useRun';
import { EMPTY_TEXTS, textsOf, textsToPayload } from '../lib/productTexts';
import { productService } from '../services/productService';
import { sellerService } from '../services/sellerService';
import { deliveryService, languageService } from '../services/shopService';
import { useToastStore } from '../store/useToastStore';
import { colors } from '../theme';

const BASE_LANGUAGE = 'uz';
const lines = (text) => text.split('\n').map((v) => v.trim()).filter(Boolean);
const digits = (value) => value.replace(/\D/g, '');

const Form = ({ product, categories, warehouses, languages, onDone }) => {
  const { t } = useTranslation();
  const { run, isSaving } = useRun();
  const addToast = useToastStore((s) => s.addToast);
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
  const current = texts[lang] ?? EMPTY_TEXTS;
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));
  const [isUploading, setIsUploading] = useState(false);
  const setImages = (update) => setForm((f) => ({ ...f, images: update(f.images) }));
  const bind = (key) => ({ value: form[key], onChangeText: set(key) });
  const bindNumber = (key) => ({ value: form[key], keyboardType: 'number-pad', onChangeText: (v) => set(key)(digits(v)) });
  const bindText = (key) => ({ value: current[key], onChangeText: (value) => setTexts({ ...texts, [lang]: { ...current, [key]: value } }) });
  // Yopilgan ombordagi mahsulot tahrirlanganda ham o'z ombori ko'rinib tursin
  const warehouseOptions =
    product && !warehouses.some((w) => w.id === product.warehouseId) ? [{ id: product.warehouseId, name: product.warehouseName }, ...warehouses] : warehouses;

  const submit = async () => {
    const payload = textsToPayload({ [BASE_LANGUAGE]: EMPTY_TEXTS, ...texts }, BASE_LANGUAGE);
    if (!payload.name || !Number(form.price)) {
      setLang(BASE_LANGUAGE);
      addToast(t('auth.fillAll'), 'error');
      return;
    }
    const { sku, ...rest } = form;
    const stock = Number(form.stock || 0);
    const data = {
      ...payload,
      ...rest,
      description: payload.description || payload.name,
      price: Number(form.price),
      oldPrice: form.oldPrice ? Number(form.oldPrice) : null,
      variants: lines(form.variants),
      ...(sku.trim() && { sku: sku.trim() }),
      // Tahrirlash paytida sotuv bo'lgan bo'lishi mumkin: tegilmagan qoldiq qayta yozilmaydi
      stock: product && stock === product.stock ? undefined : stock,
    };
    const saved = await run(() => (product ? sellerService.updateProduct(product.id, data) : sellerService.createProduct(data)), t('seller.saved'));
    if (saved) onDone();
  };

  return (
    <Screen>
      <Card>
        <Chips value={lang} onChange={setLang} options={languages.map((l) => ({ id: l.code, label: `${l.flag} ${l.name}${texts[l.code]?.name.trim() ? ' ✓' : ''}` }))} />
        <Field label={`${t('seller.name')}${lang === BASE_LANGUAGE ? ' *' : ''}`} maxLength={300} {...bindText('name')} />
        <Field label={t('product.description')} multiline {...bindText('description')} />
        <Field label={t('seller.specs')} multiline {...bindText('specs')} />
      </Card>
      <Card>
        <Chips label={t('catalog.category')} value={form.categoryId} onChange={set('categoryId')} options={categories.map((c) => ({ id: c.id, label: c.name }))} />
        <Chips label={t('catalog.warehouse')} value={form.warehouseId} onChange={set('warehouseId')} options={warehouseOptions.map((w) => ({ id: w.id, label: w.name }))} />
        <View style={[styles.row, { alignItems: 'flex-start' }]}>
          <Field style={{ flex: 1 }} label={`${t('seller.price')} (${t('common.som')}) *`} {...bindNumber('price')} />
          <Field style={{ flex: 1 }} label={t('seller.stock')} {...bindNumber('stock')} />
        </View>
        <Field label={t('seller.oldPrice')} {...bindNumber('oldPrice')} />
        <Field label="SKU" maxLength={60} placeholder={t('seller.auto')} autoCapitalize="characters" {...bind('sku')} />
        <ImageUploader images={form.images} onChange={setImages} onBusy={setIsUploading} />
        <Field label={t('seller.variants')} multiline {...bind('variants')} />
        <View style={[styles.row, { justifyContent: 'space-between' }]}>
          <Txt bold>{t('seller.visible')}</Txt>
          <Switch accessibilityLabel={t('seller.visible')} value={form.isActive} onValueChange={set('isActive')} trackColor={{ true: colors.brand, false: colors.border }} />
        </View>
      </Card>
      <Button title={t('common.save')} loading={isSaving} disabled={isUploading} onPress={submit} />
      <ActionOverlay visible={isSaving} label={t('mobile.processing')} />
    </Screen>
  );
};

const SellerProductScreen = ({ route, navigation }) => {
  const categories = useQuery({ queryKey: ['categories'], queryFn: productService.getCategories });
  const warehouses = useQuery({ queryKey: ['warehouses'], queryFn: deliveryService.getWarehouses });
  const languages = useQuery({ queryKey: ['languages'], queryFn: languageService.getAll });
  const queries = [categories, warehouses, languages];
  const failed = queries.find((q) => q.error);
  if (failed) return <ErrorMessage error={failed.error} onRetry={() => queries.forEach((q) => q.refetch())} />;
  if (queries.some((q) => !q.data)) return <FormSkeleton />;
  return <Form product={route.params?.product} categories={categories.data} warehouses={warehouses.data} languages={languages.data} onDone={navigation.goBack} />;
};

export default SellerProductScreen;
