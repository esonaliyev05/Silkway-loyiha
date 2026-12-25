import { useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { FiEdit2, FiMinus, FiPlus, FiTrash2 } from 'react-icons/fi';
import { useDebounced } from '../../hooks/useDebounced';
import { useRun } from '../../hooks/useRun';
import { card, iconButton, input, primaryButton } from '../../lib/ui';
import { productService } from '../../services/productService';
import { sellerService } from '../../services/sellerService';
import { deliveryService } from '../../services/shopService';
import ErrorState from '../ErrorState';
import Pager from '../Pager';
import SellerProductForm from './SellerProductForm';
import SafeImage from '../SafeImage';

const SellerProducts = () => {
  const { t } = useTranslation();
  const { run, isSaving } = useRun();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  // undefined: forma yopiq, null: yangi mahsulot
  const [editing, setEditing] = useState(undefined);
  const query = useDebounced(search, 300);

  const { data, error, refetch } = useQuery({
    queryKey: ['seller', 'products', page, query],
    queryFn: () => sellerService.getProducts({ page, limit: 20, search: query || undefined }),
    placeholderData: keepPreviousData,
  });
  const { data: categories } = useQuery({ queryKey: ['categories'], queryFn: productService.getCategories });
  const { data: warehouses } = useQuery({ queryKey: ['warehouses'], queryFn: deliveryService.getWarehouses });

  if (error) return <ErrorState message={error.message} onRetry={refetch} />;

  const save = (payload) =>
    run(
      () => (editing ? sellerService.updateProduct(editing.id, payload) : sellerService.createProduct(payload)),
      t('seller.saved')
    );
  const handleDelete = (product) =>
    window.confirm(t('seller.deleteConfirm', { name: product.name })) &&
    run(() => sellerService.deleteProduct(product.id), t('seller.deleted'), 'info');

  return (
    <div className="space-y-4 text-xs">
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder={t('common.search')}
          aria-label={t('common.search')}
          className={`${input} bg-white sm:max-w-xs`}
        />
        <button
          type="button"
          disabled={!categories || !warehouses}
          onClick={() => setEditing(null)}
          className={`${primaryButton} sm:ml-auto inline-flex items-center justify-center gap-1.5`}
        >
          <FiPlus /> {t('seller.add')}
        </button>
      </div>

      {!data && <div className="h-40 bg-slate-100 rounded-3xl animate-pulse" />}
      {data?.items.length === 0 && (
        <p className={`${card} text-center text-slate-500`}>{t(query ? 'catalog.noResults' : 'seller.noProducts')}</p>
      )}
      {data?.items.map((p) => (
        <article key={p.id} className={`${card} flex flex-wrap items-center gap-4`}>
          <SafeImage src={p.images[0]} className="w-14 h-14 rounded-xl object-cover bg-slate-100 shrink-0" />
          <div className="flex-1 min-w-[10rem]">
            <p className="font-bold text-sm text-slate-900 line-clamp-1">{p.name}</p>
            <p className="text-slate-400">
              {p.sku} · {p.warehouseName}
              {!p.isActive && <span className="ml-2 font-bold text-rose-600">{t('seller.hidden')}</span>}
            </p>
            <p className="font-extrabold text-brand-600 mt-0.5">{p.price.toLocaleString()} {t('common.som')}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isSaving || p.stock === 0}
              aria-label={t('seller.decrease')}
              onClick={() => run(() => sellerService.updateStock(p.id, { delta: -1 }))}
              className={iconButton}
            >
              <FiMinus />
            </button>
            <strong className={`min-w-[2.5rem] text-center ${p.stock > 5 ? 'text-slate-900' : 'text-rose-600'}`}>{p.stock}</strong>
            <button
              type="button"
              disabled={isSaving}
              aria-label={t('seller.increase')}
              onClick={() => run(() => sellerService.updateStock(p.id, { delta: 1 }))}
              className={iconButton}
            >
              <FiPlus />
            </button>
          </div>
          <div className="flex gap-2">
            <button type="button" disabled={!categories || !warehouses} aria-label={t('common.edit')} onClick={() => setEditing(p)} className={iconButton}>
              <FiEdit2 />
            </button>
            <button type="button" disabled={isSaving} aria-label={t('common.delete')} onClick={() => handleDelete(p)} className={iconButton}>
              <FiTrash2 />
            </button>
          </div>
        </article>
      ))}
      {data && <Pager page={page} totalPages={data.totalPages} onChange={setPage} />}

      {editing !== undefined && (
        <SellerProductForm
          product={editing}
          categories={categories}
          warehouses={warehouses}
          isSaving={isSaving}
          onSave={save}
          onClose={() => setEditing(undefined)}
        />
      )}
    </div>
  );
};

export default SellerProducts;
