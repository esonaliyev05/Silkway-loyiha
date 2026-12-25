export const card = 'bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-subtle';
export const tile = 'bg-white p-5 rounded-2xl border border-slate-200/80 shadow-subtle space-y-1';
export const input =
  'w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:border-brand-500';
export const select =
  'px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none focus:border-brand-500';
export const primaryButton =
  'px-4 py-2.5 bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold rounded-xl btn-press disabled:opacity-60';
export const darkButton =
  'px-4 py-2.5 bg-primary-900 hover:bg-primary-800 text-white text-xs font-bold rounded-xl btn-press disabled:opacity-60';
export const plainButton =
  'px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl disabled:opacity-60';
export const iconButton = 'p-2 rounded-lg bg-slate-100 hover:bg-brand-50 text-slate-600 hover:text-brand-600 transition';
export const toggle = (on) =>
  `px-3 py-1 rounded-lg font-bold text-[11px] ${on ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`;

export const VEHICLES = { foot: 'Piyoda', bike: 'Velosiped', moto: 'Mototsikl', car: 'Avtomobil', van: 'Yuk mashinasi' };
export const PAYMENT_STATUSES = {
  pending_advance: 'To‘lov kutilmoqda',
  advance_paid: '50% avans olindi',
  paid: 'To‘liq to‘landi',
  refunded: 'Pul qaytarildi',
};
/** Tartibi: buyurtma bosqichlari ketma-ketligi */
export const ORDER_STATUSES = {
  'New Order': { label: 'Yangi buyurtma', color: 'bg-amber-50 text-amber-700' },
  Confirmed: { label: 'Tasdiqlandi', color: 'bg-indigo-50 text-indigo-700' },
  'Packed at Warehouse': { label: 'Omborda qadoqlandi', color: 'bg-violet-50 text-violet-700' },
  'Out for Delivery': { label: 'Kuryerda, yo‘lda', color: 'bg-blue-50 text-blue-700' },
  Delivered: { label: 'Yetkazildi', color: 'bg-emerald-50 text-emerald-700' },
  Cancelled: { label: 'Bekor qilindi', color: 'bg-rose-50 text-rose-700' },
};
export const statusLabel = (status) => ORDER_STATUSES[status]?.label ?? status;
const FLOW = Object.keys(ORDER_STATUSES).slice(0, 5);
/** Keyingi bosqich; yakunlangan yoki bekor qilinganda undefined */
export const nextStatus = (status) => (FLOW.includes(status) ? FLOW[FLOW.indexOf(status) + 1] : undefined);

export const LOW_STOCK = 5;
export const stockColor = (stock) =>
  stock === 0 ? 'bg-rose-100 text-rose-700' : stock <= LOW_STOCK ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700';
export const TIERS = ['Standard', 'Silver', 'Gold', 'Platinum'];
export const money = (value) => `${Number(value || 0).toLocaleString('ru-RU')} so‘m`;
