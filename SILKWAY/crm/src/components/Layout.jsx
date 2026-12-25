import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  FiBox, FiDollarSign, FiGrid, FiLayers, FiLogOut, FiMenu, FiPackage, FiSend, FiSettings, FiShield, FiShoppingBag,
  FiShoppingCart, FiTruck, FiUsers, FiX,
} from 'react-icons/fi';
import NotificationBell from './NotificationBell';
import { useRealtime } from '../hooks/useRealtime';
import { isBoss, ROLE_LABELS } from '../lib/roles';
import { useAuthStore } from '../store/useAuthStore';
import { useNewOrdersStore } from '../store/useNewOrdersStore';

const STAFF_LINKS = [
  { to: '/', label: 'Bosh sahifa', icon: FiGrid },
  { to: '/orders', label: 'Buyurtmalar', icon: FiShoppingBag },
  { to: '/products', label: 'Mahsulotlar', icon: FiPackage },
  { to: '/categories', label: 'Toifalar', icon: FiLayers },
  { to: '/warehouses', label: 'Omborlar', icon: FiBox },
  { to: '/couriers', label: 'Kuryerlar', icon: FiTruck },
  { to: '/customers', label: 'Mijozlar', icon: FiUsers },
  { to: '/sellers', label: 'Sotuvchilar', icon: FiShoppingCart },
];
const BOSS_LINKS = [
  { to: '/finance', label: 'Moliya', icon: FiDollarSign },
  { to: '/managers', label: 'Menejerlar', icon: FiShield },
  { to: '/settings', label: 'Tariflar va tillar', icon: FiSettings },
  { to: '/telegram', label: 'Telegram', icon: FiSend },
];

const Layout = () => {
  useRealtime();
  const { user, logout } = useAuthStore();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const newOrders = useNewOrdersStore((s) => s.count);
  const resetNewOrders = useNewOrdersStore((s) => s.reset);

  useEffect(() => setMenuOpen(false), [pathname]);
  // Buyurtmalar ochiq turganda kelgani darhol ko'rilgan hisoblanadi
  useEffect(() => {
    if (pathname === '/orders' && newOrders) resetNewOrders();
  }, [pathname, newOrders, resetNewOrders]);

  const links = isBoss(user) ? [...STAFF_LINKS, ...BOSS_LINKS] : STAFF_LINKS;
  const title = links.find((l) => l.to === pathname)?.label;

  return (
    <div className="min-h-screen lg:pl-60">
      {menuOpen && <div className="fixed inset-0 z-30 bg-slate-900/50 lg:hidden" onClick={() => setMenuOpen(false)} />}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-60 bg-primary-900 text-slate-300 flex flex-col transition-transform lg:translate-x-0 ${
          menuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center gap-2.5 p-5">
          <img src="/brand-logo.svg" alt="" className="w-9 h-9 rounded-xl" />
          <div className="leading-none">
            <p className="font-extrabold text-lg text-white tracking-tight">SILKWAY</p>
            <p className="text-[9px] font-bold text-brand-500 tracking-[4px]">CRM</p>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto no-scrollbar px-3 space-y-1">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition ${
                  isActive ? 'bg-brand-500 text-white' : 'hover:bg-primary-800 hover:text-white'
                }`
              }
            >
              <Icon className="text-base" />
              <span className="flex-1">{label}</span>
              {to === '/orders' && newOrders > 0 && (
                <span className="min-w-5 px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] leading-none text-center">{newOrders}</span>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-primary-800 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-bold text-white truncate">{user.name}</p>
            <p className="text-[11px] text-brand-400">{ROLE_LABELS[user.role]}</p>
          </div>
          <button type="button" onClick={logout} aria-label="Chiqish" title="Chiqish" className="p-2.5 rounded-xl hover:bg-primary-800 hover:text-white">
            <FiLogOut />
          </button>
        </div>
      </aside>

      <header className="sticky top-0 z-20 bg-white/95 border-b border-slate-200 px-4 sm:px-6 py-4 flex items-center gap-3">
        <button type="button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menyu" className="lg:hidden p-2 rounded-xl bg-slate-100">
          {menuOpen ? <FiX /> : <FiMenu />}
        </button>
        <h1 className="text-lg font-extrabold text-primary-900">{title}</h1>
        <NotificationBell />
      </header>
      <main className="p-4 sm:p-6 max-w-7xl space-y-6">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
