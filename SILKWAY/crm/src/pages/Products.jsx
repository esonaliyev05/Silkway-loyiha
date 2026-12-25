import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FiEdit2, FiEye, FiEyeOff, FiPlus, FiSearch, FiTrash2 } from 'react-icons/fi';
import ProductForm from '../components/ProductForm';
import QueryState from '../components/QueryState';
import SafeImage from '../components/SafeImage';
import { useRun } from '../hooks/useRun';
import { card, iconButton, input, money, primaryButton, select, stockColor } from '../lib/ui';
import { adminService } from '../services/adminService';

const Products = () => {
  const { run, isSaving } = useRun();
  const [filter, setFilter] = useState({ search: '', categoryId: '', warehouseId: '', owner: '' });
  const [editing, setEditing] = useState(); // undefined: yopiq, null: yangi

  const query = useQuery({ queryKey: ['products'], queryFn: adminService.getProducts, staleTime: 0 });
  const categories = useQuery({ queryKey: ['categories'], queryFn: adminService.getCategories }).data ?? [];
  const warehouses = useQuery({ queryKey: ['warehouses'], queryFn: adminService.getWarehouses }).data ?? [];
  const languages = useQuery({ queryKey: ['languages'], queryFn: adminService.getLanguages }).data;

  const visible = useMemo(() => {
    const q = filter.search.trim().toLowerCase();
    return (query.data ?? []).filter((p) =>
      (!q || [p.name, p.sku, p.storeName].some((v) => v?.toLowerCase().includes(q))) &&
      (!filter.categoryId || p.categoryId === filter.categoryId) &&
      (!filter.warehouseId || p.warehouseId === filter.warehouseId) &&
      (!filter.owner || (filter.owner === 'sellers') === Boolean(p.sellerId)));
  }, [query.data, filter]);

  const handleSave = (payload) =>
    editing
      ? run(() => adminService.updateProduct(editing.id, payload), 'Mahsulot yangilandi')
      : run(() => adminService.createProduct(payload), 'Mahsulot qo‘shildi');
  const handleDelete = (p) => {
    if (window.confirm(`"${p.name}" o‘chirilsinmi?`)) run(() => adminService.deleteProduct(p.id), 'Mahsulot o‘chirildi', 'info');
  };
  const isReady = categories.length > 0 && warehouses.length > 0 && !!languages;

  return (
    <div className={`${card} space-y-5`}>
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-52">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
          <input value={filter.search} onChange={(e) => setFilter({ ...filter, search: e.target.value })} placeholder="Nomi, SKU yoki do‘kon..." className={`${input} pl-9`} />
        </div>
        <select value={filter.categoryId} onChange={(e) => setFilter({ ...filter, categoryId: e.target.value })} aria-label="Toifa" className={select}>
          <option value="">Barcha toifalar</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={filter.warehouseId} onChange={(e) => setFilter({ ...filter, warehouseId: e.target.value })} aria-label="Ombor" className={select}>
          <option value="">Barcha omborlar</option>
          {warehouses.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
        </select>
        <select value={filter.owner} onChange={(e) => setFilter({ ...filter, owner: e.target.value })} aria-label="Egasi" className={select}>
          <option value="">Hamma egalar</option>
          <option value="silkway">Silkway</option>
          <option value="sellers">Sotuvchilar</option>
        </select>
        <button type="button" disabled={!isReady} onClick={() => setEditing(null)} className={`${primaryButton} flex items-center gap-1.5`}><FiPlus /> Mahsulot qo‘shish</button>
      </div>

      <QueryState query={query}>
        {(products) => (
          <>
            <p className="text-xs text-slate-500">{visible.length} / {products.length} ta mahsulot</p>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 uppercase text-[10px]">
                    {['Mahsulot', 'Do‘kon', 'Toifa', 'Ombor', 'Narx', 'Qoldiq', ''].map((h) => <th key={h} className="py-2.5 pr-4">{h}</th>)}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {visible.map((p) => (
                    <tr key={p.id} className={p.isActive ? '' : 'opacity-50'}>
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-3">
                          <SafeImage src={p.images[0]} className="w-10 h-10 rounded-lg object-cover bg-slate-100 shrink-0" />
                          <div className="min-w-0 max-w-[220px]">
                            <p className="font-bold text-primary-900 truncate">{p.name}</p>
                            <p className="text-[10px] text-slate-400">{p.sku}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-slate-600">{p.storeName}</td>
                      <td className="py-3 pr-4 text-slate-600">{p.category}</td>
                      <td className="py-3 pr-4 text-slate-600">{p.warehouseName}</td>
                      <td className="py-3 pr-4 font-bold text-primary-900 whitespace-nowrap">{money(p.price)}</td>
                      <td className="py-3 pr-4"><span className={`px-2 py-0.5 rounded font-bold whitespace-nowrap ${stockColor(p.stock)}`}>{p.stock} ta</span></td>
                      <td className="py-3">
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            disabled={isSaving}
                            onClick={() => run(() => adminService.updateProduct(p.id, { isActive: !p.isActive }), p.isActive ? 'Saytdan yashirildi' : 'Saytda ko‘rinadi', 'info')}
                            aria-label={p.isActive ? 'Saytdan yashirish' : 'Saytda ko‘rsatish'}
                            title={p.isActive ? 'Saytdan yashirish' : 'Saytda ko‘rsatish'}
                            className={iconButton}
                          >
                            {p.isActive ? <FiEye /> : <FiEyeOff />}
                          </button>
                          <button type="button" disabled={!isReady} onClick={() => setEditing(p)} aria-label="Tahrirlash" title="Tahrirlash" className={iconButton}><FiEdit2 /></button>
                          <button type="button" disabled={isSaving} onClick={() => handleDelete(p)} aria-label="O‘chirish" title="O‘chirish" className={iconButton}><FiTrash2 /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </QueryState>

      {editing !== undefined && (
        <ProductForm
          product={editing}
          categories={categories}
          warehouses={warehouses}
          languages={languages.items.filter((l) => l.isActive)}
          baseLanguage={languages.baseLanguage}
          isSaving={isSaving}
          onSave={handleSave}
          onClose={() => setEditing(undefined)}
        />
      )}
    </div>
  );
};

export default Products;
