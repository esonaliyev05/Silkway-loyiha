import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { FiAlertTriangle, FiEdit2, FiMapPin, FiMinus, FiPlus } from 'react-icons/fi';
import Field from '../components/Field';
import Modal from '../components/Modal';
import QueryState from '../components/QueryState';
import StockHistoryPanel from '../components/StockHistoryPanel';
import { useRun } from '../hooks/useRun';
import { card, input, LOW_STOCK, primaryButton, select, stockColor, toggle } from '../lib/ui';
import { adminService } from '../services/adminService';

const EMPTY = { name: '', city: 'Toshkent shahri', address: '' };

const WarehouseForm = ({ warehouse, onClose }) => {
  const { run, isSaving } = useRun();
  const [form, setForm] = useState(warehouse ? { name: warehouse.name, city: warehouse.city, address: warehouse.address ?? '' } : EMPTY);
  const regions = useQuery({ queryKey: ['regions'], queryFn: adminService.getRegions }).data ?? [form.city];
  const bind = (key) => ({ value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }), className: input });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const saved = warehouse
      ? await run(() => adminService.updateWarehouse(warehouse.id, form), 'Ombor yangilandi')
      : await run(() => adminService.createWarehouse(form), 'Ombor qo‘shildi');
    if (saved) onClose();
  };
  return (
    <Modal title={warehouse ? 'Omborni tahrirlash' : 'Yangi ombor'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3">
        <Field label="Nomi"><input required minLength={2} maxLength={100} placeholder="Samarqand ombori" {...bind('name')} /></Field>
        <Field label="Viloyat"><select {...bind('city')}>{regions.map((r) => <option key={r}>{r}</option>)}</select></Field>
        <Field label="Manzil"><input maxLength={300} {...bind('address')} /></Field>
        <button type="submit" disabled={isSaving} className={`${primaryButton} w-full`}>Saqlash</button>
      </form>
    </Modal>
  );
};

const StockCard = ({ product: p }) => {
  const { run, isSaving } = useRun();
  const change = (data) => run(() => adminService.updateStock(p.id, data));
  const handleSet = (value) => {
    const stock = Math.max(0, Math.round(Number(value) || 0));
    if (stock !== p.stock) change({ stock });
  };
  const step = 'w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-700 hover:bg-slate-100 flex items-center justify-center disabled:opacity-40';
  return (
    <div className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 flex items-center justify-between gap-4">
      <div className="min-w-0">
        <p className="text-xs font-bold text-primary-900 truncate">{p.name}</p>
        <p className="text-[11px] text-slate-400 truncate">{p.sku} • {p.warehouseName} • {p.storeName}</p>
        <span className={`inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold ${stockColor(p.stock)}`}>{p.stock === 0 ? 'Tugagan' : `${p.stock} ta`}</span>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <button type="button" aria-label="Bittaga kamaytirish" disabled={p.stock === 0 || isSaving} onClick={() => change({ delta: -1 })} className={step}><FiMinus /></button>
        <input
          type="number"
          min="0"
          key={p.stock}
          defaultValue={p.stock}
          aria-label="Qoldiq"
          onBlur={(e) => handleSet(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
          className="w-16 text-center py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-extrabold"
        />
        <button type="button" aria-label="Bittaga oshirish" disabled={isSaving} onClick={() => change({ delta: 1 })} className={step}><FiPlus /></button>
      </div>
    </div>
  );
};

const Warehouses = () => {
  const { run, isSaving } = useRun();
  const [editing, setEditing] = useState(); // undefined: yopiq, null: yangi
  const [filter, setFilter] = useState({ warehouseId: '', search: '', lowOnly: false });
  const query = useQuery({ queryKey: ['warehouses'], queryFn: adminService.getWarehouses, staleTime: 0 });
  const productsQuery = useQuery({ queryKey: ['products'], queryFn: adminService.getProducts, staleTime: 0 });

  const products = productsQuery.data ?? [];
  const q = filter.search.trim().toLowerCase();
  const visible = products
    .filter((p) =>
      (!filter.warehouseId || p.warehouseId === filter.warehouseId) &&
      (!filter.lowOnly || p.stock <= LOW_STOCK) &&
      (!q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)))
    .sort((a, b) => a.name.localeCompare(b.name));
  const lowCount = products.filter((p) => p.stock <= LOW_STOCK).length;

  return (
    <>
      <div className={`${card} space-y-4`}>
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-extrabold text-primary-900">O‘zbekistondagi omborlar</h2>
          <button type="button" onClick={() => setEditing(null)} className={primaryButton}>Ombor qo‘shish</button>
        </div>
        <QueryState query={query}>
          {(warehouses) => (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {warehouses.map((w) => (
                <div key={w.id} className="p-4 rounded-2xl border border-slate-200/80 space-y-2 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-bold text-primary-900">{w.name}</p>
                    <div className="flex items-center gap-1">
                      <button type="button" disabled={isSaving} onClick={() => run(() => adminService.updateWarehouse(w.id, { isActive: !w.isActive }))} className={toggle(w.isActive)}>
                        {w.isActive ? 'Faol' : 'Nofaol'}
                      </button>
                      <button type="button" aria-label="Omborni tahrirlash" onClick={() => setEditing(w)} className="p-2 text-slate-400 hover:text-brand-600"><FiEdit2 /></button>
                    </div>
                  </div>
                  <p className="text-slate-500 flex items-center gap-1.5"><FiMapPin className="shrink-0" /> {[w.city, w.address].filter(Boolean).join(', ')}</p>
                  <p className="text-slate-600"><strong>{w.productsCount}</strong> xil mahsulot • <strong>{w.totalStock}</strong> dona</p>
                </div>
              ))}
            </div>
          )}
        </QueryState>
      </div>

      <div className={`${card} space-y-4`}>
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-base font-extrabold text-primary-900 mr-auto">Qoldiqlar</h2>
          <button
            type="button"
            onClick={() => setFilter({ ...filter, lowOnly: !filter.lowOnly })}
            className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${filter.lowOnly ? 'bg-amber-500 text-white' : 'bg-amber-50 text-amber-700'}`}
          >
            <FiAlertTriangle /> Kam qolgan: {lowCount}
          </button>
          <select value={filter.warehouseId} onChange={(e) => setFilter({ ...filter, warehouseId: e.target.value })} aria-label="Ombor bo‘yicha filtr" className={select}>
            <option value="">Barcha omborlar</option>
            {(query.data ?? []).map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
          </select>
          <input value={filter.search} onChange={(e) => setFilter({ ...filter, search: e.target.value })} placeholder="Nomi yoki SKU..." className={`${input} sm:w-56`} />
        </div>
        <QueryState query={productsQuery}>
          {() => (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {visible.map((p) => <StockCard key={p.id} product={p} />)}
            </div>
          )}
        </QueryState>
      </div>
      <StockHistoryPanel products={products} />
      {editing !== undefined && <WarehouseForm warehouse={editing} onClose={() => setEditing(undefined)} />}
    </>
  );
};

export default Warehouses;
