import { useDeferredValue, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { FiArrowRight, FiCheck, FiClock, FiSearch } from 'react-icons/fi';
import CopyButton from '../components/CopyButton';
import Field from '../components/Field';
import Pager from '../components/Pager';
import QueryState from '../components/QueryState';
import StatusBadge from '../components/StatusBadge';
import { useRun } from '../hooks/useRun';
import { formatDateTime } from '../lib/format';
import { card, darkButton, input, money, nextStatus, ORDER_STATUSES, PAYMENT_STATUSES, plainButton, primaryButton, select, statusLabel } from '../lib/ui';
import { adminService } from '../services/adminService';

const EMPTY_FILTER = { search: '', status: '', courierId: '', from: '', to: '', page: 1 };

const OrderCard = ({ order, couriers }) => {
  const { run, isSaving } = useRun();
  const [tracking, setTracking] = useState(null); // null: o'zgartirilmagan
  const [note, setNote] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const next = nextStatus(order.status);

  const save = async (change, message = `${order.orderNumber} saqlandi`) => {
    const saved = await run(() => adminService.updateOrder(order.orderNumber, change), message);
    // Boshqa maydon saqlanganda yozilayotgan treking kodi o'chib ketmasin
    if (saved && 'trackingCode' in change) setTracking(null);
  };
  const setStatus = async (status) => {
    if (status === 'Cancelled' && !window.confirm(`${order.orderNumber} bekor qilinsinmi? Tovarlar omborga qaytadi.`)) return;
    await save({ status, ...(note.trim() && { note: note.trim() }) }, `${order.orderNumber}: ${statusLabel(status)}`);
    setNote('');
  };

  return (
    <article className="p-4 rounded-2xl border border-slate-200/80 bg-slate-50/50 space-y-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-extrabold text-sm text-primary-900 flex items-center">{order.orderNumber}<CopyButton value={order.orderNumber} label="Buyurtma raqami" /></span>
          <StatusBadge status={order.status} />
          <span className="text-slate-400">{formatDateTime(order.createdAt)}</span>
        </div>
        <p className="font-black text-primary-900">
          {money(order.total)}{' '}
          <span className="text-brand-600 font-bold">
            {order.paymentPlan === 'full' ? '(to‘liq to‘lov)' : `(avans ${money(order.advancePayment)} + qoldiq ${money(order.remainingBalance)})`}
          </span>
        </p>
      </div>

      <p className="text-slate-600">
        <strong>{order.recipient}</strong> • <a href={`tel:${order.phone.replace(/\s/g, '')}`} className="hover:text-brand-600">{order.phone}</a>
        {order.telegram && ` • ${order.telegram}`} • {order.deliveryType === 'pickup' ? 'O‘zi olib ketadi' : [order.region, order.city, order.address].filter(Boolean).join(', ')}
      </p>
      {order.notes && <p className="text-slate-500">Izoh: {order.notes}</p>}
      <ul className="text-slate-600 space-y-0.5">
        {order.items.map((i) => (
          <li key={i.id}>
            {i.quantity} × {i.name}{[i.color, i.variant].filter(Boolean).map((v) => ` / ${v}`)} — {money(i.price * i.quantity)} <span className="text-slate-400">({i.storeName})</span>
          </li>
        ))}
      </ul>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-3 border-t border-slate-200/70">
        <Field label="Holat">
          <select value={order.status} disabled={isSaving} onChange={(e) => setStatus(e.target.value)} className={`${select} w-full`}>
            {Object.entries(ORDER_STATUSES).map(([id, { label }]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </Field>
        <Field label="Kuryer">
          <select value={order.courier?.id ?? ''} disabled={isSaving} onChange={(e) => save({ courierId: e.target.value || null })} className={`${select} w-full`}>
            <option value="">Biriktirilmagan</option>
            {couriers.filter((c) => c.isActive || c.id === order.courier?.id).map((c) => (
              <option key={c.id} value={c.id}>{c.name} ({c.activeDeliveries.length})</option>
            ))}
          </select>
        </Field>
        <Field label="To‘lov">
          <select value={order.paymentStatus} disabled={isSaving} onChange={(e) => save({ paymentStatus: e.target.value })} className={`${select} w-full`}>
            {Object.entries(PAYMENT_STATUSES).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </Field>
        <Field label="Treking kodi">
          <span className="flex gap-1.5">
            <input value={tracking ?? order.trackingCode ?? ''} onChange={(e) => setTracking(e.target.value)} placeholder="Kod..." className={input} />
            <button type="button" aria-label="Treking kodini saqlash" disabled={isSaving || tracking === null} onClick={() => save({ trackingCode: tracking || null })} className={darkButton}>
              <FiCheck />
            </button>
            {order.trackingCode && <CopyButton value={order.trackingCode} label="Treking kodi" />}
          </span>
        </Field>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <input value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} placeholder="Holat bilan birga izoh (ixtiyoriy, mijoz ko‘radi)" className={`${input} flex-1 min-w-52`} />
        {next && (
          <button type="button" disabled={isSaving} onClick={() => setStatus(next)} className={`${primaryButton} flex items-center gap-1.5`}>
            {statusLabel(next)} <FiArrowRight />
          </button>
        )}
        <button type="button" onClick={() => setShowHistory(!showHistory)} className={`${plainButton} py-2.5 flex items-center gap-1.5`}>
          <FiClock /> Tarix ({order.history.length})
        </button>
      </div>
      {showHistory && (
        <ol className="border-l-2 border-brand-200 pl-4 space-y-2">
          {order.history.map((h) => (
            <li key={h.createdAt + h.status}>
              <p className="font-bold text-primary-900">{statusLabel(h.status)} <span className="font-medium text-slate-400">{formatDateTime(h.createdAt)}</span></p>
              {h.note && <p className="text-slate-500">{h.note}</p>}
            </li>
          ))}
        </ol>
      )}
    </article>
  );
};

const Orders = () => {
  const [filter, setFilter] = useState(EMPTY_FILTER);
  const { state } = useLocation();
  // Bildirishnomadan kelganda kerakli buyurtma yoki holat darhol ochiladi
  useEffect(() => {
    if (state) setFilter({ ...EMPTY_FILTER, ...state });
  }, [state]);
  const params = useDeferredValue(filter);
  const query = useQuery({
    queryKey: ['orders', params],
    queryFn: () => adminService.getOrders({ ...params, limit: 20 }),
    placeholderData: keepPreviousData,
    staleTime: 0,
  });
  const couriers = useQuery({ queryKey: ['couriers'], queryFn: adminService.getCouriers, staleTime: 0 }).data ?? [];
  const change = (patch) => setFilter({ ...filter, page: 1, ...patch });

  return (
    <div className={`${card} space-y-5`}>
      <div className="flex flex-wrap gap-2">
        {[['', 'Barchasi'], ...Object.entries(ORDER_STATUSES).map(([id, { label }]) => [id, label])].map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => change({ status: id })}
            className={`px-3 py-2 rounded-xl text-xs font-bold ${filter.status === id ? 'bg-primary-900 text-white' : 'bg-slate-100 text-slate-600'}`}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-52">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
          <input value={filter.search} onChange={(e) => change({ search: e.target.value })} placeholder="Raqam, ism, telefon yoki treking kodi..." className={`${input} pl-9`} />
        </div>
        <select value={filter.courierId} onChange={(e) => change({ courierId: e.target.value })} aria-label="Kuryer bo‘yicha filtr" className={select}>
          <option value="">Barcha kuryerlar</option>
          {couriers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <input type="date" value={filter.from} onChange={(e) => change({ from: e.target.value })} aria-label="Sanadan" className={select} />
        <input type="date" value={filter.to} onChange={(e) => change({ to: e.target.value })} aria-label="Sanagacha" className={select} />
      </div>
      <QueryState query={query}>
        {({ items, total, page, totalPages }) => (
          <>
            <p className="text-xs text-slate-500">{total} ta buyurtma</p>
            <div className="space-y-3">
              {items.map((o) => <OrderCard key={o.id} order={o} couriers={couriers} />)}
            </div>
            <Pager page={page} totalPages={totalPages} onChange={(p) => setFilter({ ...filter, page: p })} />
          </>
        )}
      </QueryState>
    </div>
  );
};

export default Orders;
