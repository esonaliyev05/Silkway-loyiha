import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { FiAlertTriangle, FiBell, FiShoppingBag, FiShoppingCart } from 'react-icons/fi';
import { adminService } from '../services/adminService';
import { useNotificationsStore } from '../store/useNotificationsStore';

const KINDS = {
  order: { icon: FiShoppingBag, color: 'bg-brand-50 text-brand-600' },
  seller: { icon: FiShoppingCart, color: 'bg-indigo-50 text-indigo-600' },
  stock: { icon: FiAlertTriangle, color: 'bg-amber-50 text-amber-600' },
};
const time = (date) => date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });

const Row = ({ kind, to, state, title, text, note, onClick }) => {
  const { icon: Icon, color } = KINDS[kind];
  return (
    <Link to={to} state={state} onClick={onClick} className="flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 focus-visible:bg-slate-50">
      <span className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${color}`}><Icon /></span>
      <span className="flex-1 min-w-0">
        <span className="block font-bold text-primary-900 truncate">{title}</span>
        <span className="block text-slate-500 truncate">{text}</span>
      </span>
      {note && <span className="text-[10px] text-slate-400">{note}</span>}
    </Link>
  );
};

const NotificationBell = () => {
  const { items, unseen, markSeen } = useNotificationsStore();
  const [isOpen, setIsOpen] = useState(false);
  const box = useRef(null);
  const { data } = useQuery({ queryKey: ['dashboard'], queryFn: adminService.getDashboard, staleTime: 0 });

  useEffect(() => {
    if (!isOpen) return undefined;
    const onPointer = (e) => !box.current.contains(e.target) && setIsOpen(false);
    const onKey = (e) => e.key === 'Escape' && setIsOpen(false);
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [isOpen]);
  // Oyna ochiq turganda kelgani darhol ko'rilgan hisoblanadi
  useEffect(() => {
    if (isOpen && unseen) markSeen();
  }, [isOpen, unseen, markSeen]);

  const close = () => setIsOpen(false);
  const waiting = [
    data?.newOrders > 0 && { kind: 'order', to: '/orders', state: { status: 'New Order' }, title: `${data.newOrders} ta buyurtma`, text: 'Tasdiqlash kutilmoqda' },
    data?.pendingSellers > 0 && { kind: 'seller', to: '/sellers', title: `${data.pendingSellers} ta sotuvchi arizasi`, text: 'Ko‘rib chiqish kerak' },
    data?.lowStockCount > 0 && { kind: 'stock', to: '/warehouses', title: `${data.lowStockCount} ta tovar kam qolgan`, text: 'Omborni to‘ldiring' },
  ].filter(Boolean);

  return (
    <div ref={box} className="relative ml-auto">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-label={`Bildirishnomalar${unseen ? `, ${unseen} ta yangi` : ''}`}
        className="relative p-2.5 rounded-xl bg-slate-100 hover:bg-brand-50 text-slate-600 hover:text-brand-600 transition"
      >
        <FiBell key={unseen} className={unseen ? 'animate-ring text-brand-600' : ''} />
        {unseen > 0 && (
          <span className="absolute -top-1 -right-1 min-w-5 px-1 py-1 rounded-full bg-rose-500 text-white text-[10px] font-bold leading-none text-center ring-2 ring-white">{unseen > 99 ? '99+' : unseen}</span>
        )}
      </button>
      {isOpen && (
        <section aria-label="Bildirishnomalar" className="absolute right-0 top-full mt-2 w-80 max-w-[calc(100vw-2rem)] max-h-[70vh] overflow-y-auto bg-white rounded-2xl border border-slate-200 shadow-modal text-xs py-2">
          <h2 className="px-4 py-1.5 text-[11px] font-bold text-slate-400 uppercase">Kutayotgan ishlar</h2>
          {waiting.map((w) => <Row key={w.title} {...w} onClick={close} />)}
          {data && !waiting.length && <p className="px-4 py-2 text-slate-500">Hammasi bajarilgan</p>}
          <h2 className="px-4 pt-3 pb-1.5 mt-2 border-t border-slate-100 text-[11px] font-bold text-slate-400 uppercase">Jonli xabarlar</h2>
          {items.map(({ key, at, ...item }) => <Row key={key} {...item} note={time(at)} onClick={close} />)}
          {!items.length && <p className="px-4 py-2 text-slate-500">Siz kirganingizdan beri yangi xabar yo‘q</p>}
        </section>
      )}
    </div>
  );
};

export default NotificationBell;
