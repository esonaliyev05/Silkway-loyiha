import { NavLink } from 'react-router-dom';
import { FiHome, FiGrid, FiHeart, FiShoppingCart, FiUser } from 'react-icons/fi';
import { useCartStore } from '../store/useCartStore';
import { useFavoritesStore } from '../store/useFavoritesStore';
import { useAuthStore } from '../store/useAuthStore';
import { useTranslation } from 'react-i18next';

export const BottomNav = () => {
  const { t } = useTranslation();
  const cartCount = useCartStore((state) => state.getCartCount());
  const favCount = useFavoritesStore((state) => state.items.length);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const navItems = [
    { to: '/', icon: FiHome, label: t('common.home'), badge: 0, end: true },
    { to: '/catalog', icon: FiGrid, label: t('catalog.title'), badge: 0 },
    { to: '/cart', icon: FiShoppingCart, label: t('nav.cart'), badge: cartCount, badgeColor: 'bg-brand-500' },
    { to: '/favorites', icon: FiHeart, label: t('nav.favorites'), badge: favCount, badgeColor: 'bg-rose-500' },
    { to: isAuthenticated ? '/profile' : '/login', icon: FiUser, label: isAuthenticated ? t('profile.title') : t('nav.login'), badge: 0 },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-modal pb-[env(safe-area-inset-bottom)]">
      <div className="flex justify-around items-center px-1 py-1">
        {navItems.map(({ to, icon: Icon, label, badge, badgeColor, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-1.5 px-2 rounded-xl transition-all duration-200 min-w-[56px] btn-press ${
                isActive ? 'text-brand-600 font-bold' : 'text-slate-400 hover:text-slate-700'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div className="relative">
                  <div className={`p-1 rounded-xl transition-all ${isActive ? 'bg-brand-50' : ''}`}>
                    <Icon className={`text-xl transition-transform ${isActive ? 'scale-110 text-brand-600' : ''}`} />
                  </div>
                  {badge > 0 && (
                    <span className={`absolute -top-1 -right-1 ${badgeColor} text-white text-[9px] font-extrabold rounded-full min-w-[16px] h-4 flex items-center justify-center px-0.5 shadow-xs`}>
                      {badge > 99 ? '99+' : badge}
                    </span>
                  )}
                </div>
                <span className={`text-[10px] mt-0.5 leading-none tracking-tight ${isActive ? 'text-brand-600 font-bold' : 'text-slate-500 font-medium'}`}>
                  {label}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
};

export default BottomNav;
