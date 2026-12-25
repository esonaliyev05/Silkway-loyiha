import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate, useLocation } from 'react-router-dom';
import brandLogo from '../assets/icons/brand-logo.svg';
import { useAuthStore } from '../store/useAuthStore';
import { useCartStore } from '../store/useCartStore';
import { useFavoritesStore } from '../store/useFavoritesStore';
import { useTranslation } from 'react-i18next';
import { useLanguages } from '../hooks/useLanguages';
import {
  FiSearch,
  FiUser,
  FiHeart,
  FiShoppingCart,
  FiGrid,
  FiMenu,
  FiX,
  FiPhone,
  FiHelpCircle,
  FiChevronDown,
  FiChevronRight,
  FiLogOut,
  FiPackage,
  FiTruck,
  FiShield,
  FiBox,
  FiShoppingBag,
} from 'react-icons/fi';
import {
  MdSmartphone,
  MdKitchen,
  MdFaceRetouchingNatural,
  MdSportsHandball,
  MdLocalFireDepartment,
} from 'react-icons/md';
import { BsBagHeart } from 'react-icons/bs';

const getMegaCategories = (t) => [
  {
    id: 'electronics',
    name: t('nav.electronics'),
    path: '/catalog?category=Elektronika',
    icon: <MdSmartphone className="text-lg" />,
    color: 'text-blue-600',
    promo: {
      title: 'Smartfonlar va Gadjetlar',
      desc: 'Eng so‘nggi modellar chegirmada',
      badge: '-35%',
      img: '/images/smartphones.webp',
    },
    subs: [
      { name: t('nav.subcategories.smartphones'), path: '/catalog?category=Elektronika&sub=smartphones' },
      { name: t('nav.subcategories.laptops'), path: '/catalog?category=Elektronika&sub=laptops' },
      { name: t('nav.subcategories.headphones'), path: '/catalog?category=Elektronika&sub=headphones' },
      { name: t('nav.subcategories.watches'), path: '/catalog?category=Elektronika&sub=watches' },
      { name: t('nav.subcategories.gadgets'), path: '/catalog?category=Elektronika&sub=gadgets' },
    ],
  },
  {
    id: 'clothing',
    name: t('nav.clothing'),
    path: '/catalog?category=Kiyim',
    icon: <BsBagHeart className="text-lg" />,
    color: 'text-pink-600',
    promo: {
      title: 'Brend kiyimlar',
      desc: 'Kiyim va poyabzallar omborda tayyor',
      badge: 'TOP',
      img: '/images/shoes.webp',
    },
    subs: [
      { name: t('nav.subcategories.men'), path: '/catalog?category=Kiyim&sub=men' },
      { name: t('nav.subcategories.shoes'), path: '/catalog?category=Kiyim&sub=shoes' },
      { name: t('nav.subcategories.sportswear'), path: '/catalog?category=Kiyim&sub=sportswear' },
    ],
  },
  {
    id: 'home',
    name: t('nav.home'),
    path: '/catalog?category=Uy',
    icon: <MdKitchen className="text-lg" />,
    color: 'text-emerald-600',
    promo: {
      title: 'Shinam va Qulay Uy',
      desc: 'Oshxona va uy jihozlari',
      badge: 'HIT',
      img: '/images/home.webp',
    },
    subs: [
      { name: t('nav.subcategories.kitchen'), path: '/catalog?category=Uy&sub=kitchen' },
      { name: t('nav.subcategories.cleaning'), path: '/catalog?category=Uy&sub=cleaning' },
      { name: t('nav.subcategories.lighting'), path: '/catalog?category=Uy&sub=lighting' },
    ],
  },
  {
    id: 'beauty',
    name: t('nav.beauty'),
    path: '/catalog?category=Goʻzallik',
    icon: <MdFaceRetouchingNatural className="text-lg" />,
    color: 'text-purple-600',
    promo: {
      title: 'Go‘zallik va parvarish',
      desc: 'Terini parvarishlash to‘plamlari',
      badge: 'NEW',
      img: '/images/beauty.webp',
    },
    subs: [
      { name: t('nav.subcategories.hair'), path: '/catalog?category=Goʻzallik&sub=hair' },
      { name: t('nav.subcategories.skincare'), path: '/catalog?category=Goʻzallik&sub=skincare' },
    ],
  },
  {
    id: 'sports',
    name: t('nav.sports'),
    path: '/catalog?category=Sport',
    icon: <MdSportsHandball className="text-lg" />,
    color: 'text-brand-600',
    promo: {
      title: 'Sport va Fitnes Tovarlari',
      desc: 'Trenajyor va sport aksessuarlari',
      badge: '-40%',
      img: '/images/sport.webp',
    },
    subs: [
      { name: t('nav.subcategories.gym'), path: '/catalog?category=Sport&sub=gym' },
      { name: t('nav.subcategories.outdoor'), path: '/catalog?category=Sport&sub=outdoor' },
    ],
  },
];

const HOT_KEYWORDS = ['Redmi Note 13', 'Air Pro 2', 'Noutbuk', 'Smart soat'];

const Navbar = () => {
  const { t } = useTranslation();
  const { languages, activeLang, current: currentLangObj, changeLanguage: selectLanguage } = useLanguages();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [megaMenuIdx, setMegaMenuIdx] = useState(null);
  const [mobileExpanded, setMobileExpanded] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const { isAuthenticated, user, logout } = useAuthStore();
  const cartCount = useCartStore((state) => state.getCartCount());
  const favCount = useFavoritesStore((state) => state.items.length);
  // Xodimlar CRM'da ishlaydi, ularga sotuvchi bo'limi ko'rsatilmaydi
  const sellerLabel = { seller: 'nav.seller', customer: 'nav.becomeSeller' }[user?.role];

  const hoverTimeout = useRef(null);
  const langRef = useRef(null);
  const userRef = useRef(null);

  const megaCategories = getMegaCategories(t);

  // Sync search input with URL `q` parameter
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setSearchQuery(params.get('q') || '');
  }, [location.search]);

  // Close dropdowns on outside click or Escape
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (langRef.current && !langRef.current.contains(e.target)) {
        setLangDropdownOpen(false);
      }
      if (userRef.current && !userRef.current.contains(e.target)) {
        setUserDropdownOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setLangDropdownOpen(false);
        setUserDropdownOpen(false);
        setMegaMenuIdx(null);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const changeLanguage = (lang) => {
    selectLanguage(lang);
    setLangDropdownOpen(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/catalog?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/catalog');
    }
    setMobileMenuOpen(false);
  };

  const handleKeywordClick = (kw) => {
    setSearchQuery(kw);
    navigate(`/catalog?q=${encodeURIComponent(kw)}`);
  };

  const handleCatEnter = (idx) => {
    clearTimeout(hoverTimeout.current);
    setMegaMenuIdx(idx);
  };

  const handleCatLeave = () => {
    hoverTimeout.current = setTimeout(() => {
      setMegaMenuIdx(null);
    }, 150);
  };

  const handleLogout = () => {
    logout();
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="w-full font-sans sticky top-0 z-40 bg-white shadow-subtle border-b border-slate-200/80">
      {/* 1. TOP UTILITY BAR */}
      <div className="bg-primary-900 text-slate-300 text-[11px] py-1.5 px-4 sm:px-8 lg:px-16 flex justify-between items-center border-b border-primary-800">
        <div className="flex items-center space-x-3 truncate">
          <span className="flex items-center gap-1.5 text-brand-400 font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-pulse" />
            <span>Silkway:</span>
          </span>
          <p className="truncate text-slate-300">{t('nav.topBanner')}</p>
        </div>

        <div className="hidden md:flex items-center space-x-4 text-slate-300">
          <NavLink
            to="/tracking"
            className={({ isActive }) =>
              `hover:text-white transition flex items-center gap-1.5 ${isActive ? 'text-brand-400 font-bold' : ''}`
            }
          >
            <FiTruck className="text-xs text-brand-400" />
            <span>{t('nav.trackPackage')}</span>
          </NavLink>
          <span className="text-primary-700">•</span>
          <a href="tel:+998712002026" className="hover:text-white transition font-medium flex items-center gap-1.5">
            <FiPhone className="text-xs text-brand-400" />
            <span>+998 71 200 20 26</span>
          </a>
          <span className="text-primary-700">|</span>

          {/* Language Switcher */}
          <div className="relative" ref={langRef}>
            <button
              type="button"
              onClick={() => setLangDropdownOpen(!langDropdownOpen)}
              className="hover:text-white cursor-pointer transition flex items-center gap-1.5 text-xs font-semibold focus:outline-none"
            >
              <span>{currentLangObj.flag}</span>
              <span>{currentLangObj.short}</span>
              <FiChevronDown className={`text-xs transition-transform ${langDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {langDropdownOpen && (
              <div className="absolute right-0 mt-2 w-36 bg-white text-slate-800 rounded-2xl shadow-dropdown py-1.5 z-50 border border-slate-100">
                {languages.map(({ code, name, flag }) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => changeLanguage(code)}
                    className={`w-full text-left px-3.5 py-2 hover:bg-slate-50 transition flex items-center justify-between text-xs font-medium ${
                      activeLang === code ? 'text-brand-600 font-bold bg-brand-50/50' : 'text-slate-700'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span>{flag}</span>
                      <span>{name}</span>
                    </span>
                    {activeLang === code && <span className="text-[11px] text-brand-600 font-bold">✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2. MAIN HEADER */}
      <div className="px-4 sm:px-8 lg:px-16 py-3 bg-white flex items-center justify-between gap-3 sm:gap-5">
        <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
          <img
            src={brandLogo}
            alt="Silkway Express Logo"
            className="w-10 h-10 object-contain rounded-xl shadow-xs group-hover:scale-105 transition-transform duration-200"
          />
          <div className="flex flex-col leading-tight">
            <span className="text-primary-900 font-extrabold text-[20px] sm:text-[22px] tracking-tight group-hover:text-brand-600 transition-colors">
              SILKWAY
            </span>
            <span className="text-brand-500 font-bold text-[8px] sm:text-[9px] tracking-[4px] uppercase -mt-0.5">
              EXPRESS
            </span>
          </div>
        </Link>

        <NavLink
          to="/catalog"
          className={({ isActive }) =>
            `hidden lg:flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition shadow-sm btn-press shrink-0 ${
              isActive
                ? 'bg-brand-500 text-white'
                : 'bg-primary-900 hover:bg-primary-800 text-white'
            }`
          }
        >
          <FiGrid className="text-sm text-brand-300" />
          <span>{t('nav.catalog')}</span>
        </NavLink>

        {/* Search Input */}
        <div className="hidden sm:flex flex-1 max-w-2xl mx-2 md:mx-4 flex-col gap-1.5">
          <form onSubmit={handleSearch} className="relative w-full">
            <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl overflow-hidden focus-within:bg-white focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/20 transition-all shadow-subtle">
              <FiSearch className="w-4 h-4 ml-3.5 text-slate-400 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('nav.searchPlaceholder')}
                className="w-full py-2.5 px-2.5 text-xs sm:text-sm bg-transparent outline-none text-slate-800 placeholder-slate-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label={t('common.close')}
                  className="text-slate-400 hover:text-slate-700 p-1.5 shrink-0"
                >
                  <FiX className="text-sm" />
                </button>
              )}
              <button
                type="submit"
                className="bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white font-bold text-xs px-5 py-2.5 m-1 rounded-lg transition shrink-0 btn-press"
              >
                {t('nav.searchBtn')}
              </button>
            </div>
          </form>

          <div className="hidden md:flex items-center gap-2 text-[11px] text-slate-400 pl-1 overflow-x-auto no-scrollbar">
            <span className="text-slate-400 font-medium shrink-0">Ommabop:</span>
            {HOT_KEYWORDS.map((kw) => (
              <button
                key={kw}
                type="button"
                onClick={() => handleKeywordClick(kw)}
                className="hover:text-brand-600 transition underline-offset-2 hover:underline shrink-0"
              >
                {kw}
              </button>
            ))}
          </div>
        </div>

        {/* Action Icons */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* User Dropdown */}
          <div className="relative" ref={userRef}>
            {isAuthenticated ? (
              <div>
                <button
                  type="button"
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-50 transition border border-transparent hover:border-slate-200"
                >
                  <div className="w-8 h-8 rounded-full bg-primary-900 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                    {user?.name?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <div className="hidden md:flex flex-col text-left leading-none">
                    <span className="text-[10px] text-slate-400 font-medium">{t('nav.cabinet')}</span>
                    <span className="text-xs font-bold text-slate-800 max-w-[85px] truncate mt-0.5">
                      {user?.name?.split(' ')[0] || 'Mijoz'}
                    </span>
                  </div>
                  <FiChevronDown className="text-xs text-slate-400 hidden md:block" />
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-dropdown border border-slate-100 py-2 z-50">
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-xs font-bold text-slate-800 truncate">{user?.name || 'Mijoz'}</p>
                      <p className="text-[11px] text-slate-400 truncate">{user?.phone || user?.email || ''}</p>
                    </div>
                    <Link
                      to="/profile"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-brand-600 transition"
                    >
                      <FiUser className="text-sm text-slate-400" />
                      <span>{t('profile.title')}</span>
                    </Link>
                    <Link
                      to="/orders"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-brand-600 transition"
                    >
                      <FiPackage className="text-sm text-slate-400" />
                      <span>{t('orders.title')}</span>
                    </Link>
                    <Link
                      to="/tracking"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-brand-600 transition"
                    >
                      <FiTruck className="text-sm text-slate-400" />
                      <span>{t('nav.trackPackage')}</span>
                    </Link>
                    {sellerLabel && (
                      <Link
                        to="/seller"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-bold text-brand-600 bg-brand-50/50 hover:bg-brand-50 transition"
                      >
                        <FiShoppingBag className="text-sm" />
                        <span>{t(sellerLabel)}</span>
                      </Link>
                    )}
                    <div className="border-t border-slate-100 my-1" />
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 transition text-left"
                    >
                      <FiLogOut className="text-sm" />
                      <span>{t('nav.logout')}</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-2 rounded-xl text-slate-700 hover:text-brand-600 hover:bg-slate-50 transition border border-transparent hover:border-slate-200"
              >
                <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600">
                  <FiUser className="text-base" />
                </div>
                <div className="hidden md:flex flex-col text-left leading-none">
                  <span className="text-[10px] text-slate-400 font-medium">{t('nav.cabinet')}</span>
                  <span className="text-xs font-bold text-slate-800 mt-0.5">{t('nav.login')}</span>
                </div>
              </Link>
            )}
          </div>

          {/* Wishlist */}
          <NavLink
            to="/favorites"
            className={({ isActive }) =>
              `flex items-center gap-2 p-1.5 sm:px-2.5 sm:py-2 rounded-xl transition relative group ${
                isActive ? 'text-rose-600 bg-rose-50' : 'text-slate-700 hover:text-brand-600 hover:bg-slate-50'
              }`
            }
            aria-label={t('nav.favorites')}
          >
            <div className="relative">
              <FiHeart className="text-xl group-hover:scale-110 transition-transform" />
              {favCount > 0 && (
                <span className="absolute -top-1.5 -right-2 bg-rose-500 text-white text-[9px] font-extrabold rounded-full min-w-[16px] h-4 flex items-center justify-center px-0.5 shadow-xs">
                  {favCount > 99 ? '99+' : favCount}
                </span>
              )}
            </div>
            <span className="text-xs font-semibold hidden lg:block">{t('nav.favorites')}</span>
          </NavLink>

          {/* Cart */}
          <NavLink
            to="/cart"
            className={({ isActive }) =>
              `flex items-center gap-2 px-3 py-2 rounded-xl border transition group btn-press ${
                isActive
                  ? 'bg-brand-50 border-brand-400 text-brand-700'
                  : 'bg-slate-50 hover:bg-brand-50 hover:border-brand-300 border-slate-200 text-slate-800'
              }`
            }
            aria-label={t('nav.cart')}
          >
            <div className="relative">
              <FiShoppingCart className="text-xl text-primary-900 group-hover:text-brand-600 transition-colors" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2.5 bg-brand-500 text-white text-[9px] font-extrabold rounded-full min-w-[17px] h-4 flex items-center justify-center px-1 shadow-xs animate-pulse-subtle">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </div>
            <span className="text-xs font-bold text-primary-900 group-hover:text-brand-600 transition-colors hidden sm:block">
              {t('nav.cart')}
            </span>
          </NavLink>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100 transition"
            aria-label="Menu"
          >
            {mobileMenuOpen ? <FiX className="w-6 h-6" /> : <FiMenu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Search Row */}
      <div className="sm:hidden px-4 pb-3 bg-white border-t border-slate-100 pt-2">
        <form onSubmit={handleSearch} className="flex">
          <div className="relative w-full flex items-center bg-slate-50 border border-slate-200 rounded-xl overflow-hidden focus-within:bg-white focus-within:border-brand-500">
            <FiSearch className="w-4 h-4 ml-3 text-slate-400 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('nav.searchPlaceholder')}
              className="w-full py-2 pl-2.5 pr-2 text-xs bg-transparent outline-none text-slate-800"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-slate-400 p-1"
                aria-label={t('common.close')}
              >
                <FiX className="text-xs" />
              </button>
            )}
            <button type="submit" className="bg-brand-500 text-white font-bold text-xs px-3.5 py-1.5 m-1 rounded-lg shrink-0">
              {t('nav.searchBtn')}
            </button>
          </div>
        </form>
      </div>

      {/* 3. CATEGORIES NAVIGATION (Desktop) */}
      <div className="hidden lg:block bg-white border-t border-slate-100 relative">
        <div className="px-4 sm:px-8 lg:px-16 h-11 flex items-center justify-between">
          <div className="flex items-center gap-0.5 h-full">
            {megaCategories.map((cat, idx) => (
              <div
                key={cat.id}
                className="relative h-full"
                onMouseEnter={() => handleCatEnter(idx)}
                onMouseLeave={handleCatLeave}
              >
                <Link
                  to={cat.path}
                  onClick={() => setMegaMenuIdx(null)}
                  className={`flex items-center gap-1.5 px-3 h-full text-xs font-semibold transition border-b-2 ${
                    megaMenuIdx === idx
                      ? 'border-brand-500 text-brand-600 bg-slate-50/60'
                      : 'border-transparent text-slate-700 hover:text-brand-600 hover:border-brand-300'
                  }`}
                >
                  <span className={cat.color}>{cat.icon}</span>
                  <span>{cat.name}</span>
                  <FiChevronDown className={`text-xs text-slate-400 transition-transform ${megaMenuIdx === idx ? 'rotate-180 text-brand-600' : ''}`} />
                </Link>

                {megaMenuIdx === idx && (
                  <div
                    className="absolute top-full left-0 mt-0 w-[560px] bg-white rounded-2xl shadow-dropdown border border-slate-100 p-5 z-50 grid grid-cols-12 gap-5"
                    onMouseEnter={() => clearTimeout(hoverTimeout.current)}
                    onMouseLeave={handleCatLeave}
                  >
                    <div className="col-span-7">
                      <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-100">
                        <span className="text-xs font-extrabold text-primary-900 uppercase tracking-wider flex items-center gap-1.5">
                          <span className={cat.color}>{cat.icon}</span>
                          <span>{cat.name}</span>
                        </span>
                        <Link
                          to={cat.path}
                          onClick={() => setMegaMenuIdx(null)}
                          className="text-[11px] font-bold text-brand-600 hover:underline flex items-center gap-0.5"
                        >
                          {t('home.viewAll')} <FiChevronRight className="text-xs" />
                        </Link>
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {cat.subs.map((sub, sIdx) => (
                          <Link
                            key={sIdx}
                            to={sub.path}
                            onClick={() => setMegaMenuIdx(null)}
                            className="flex items-center justify-between px-2.5 py-2 rounded-xl text-xs text-slate-600 hover:bg-brand-50/70 hover:text-brand-600 transition font-medium"
                          >
                            <span>{sub.name}</span>
                            <FiChevronRight className="text-[10px] opacity-40" />
                          </Link>
                        ))}
                      </div>
                    </div>

                    <div className="col-span-5 bg-gradient-to-br from-slate-50 to-orange-50/40 rounded-xl p-3.5 border border-slate-100 flex flex-col justify-between">
                      <div>
                        <span className="inline-block bg-brand-500 text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded-md mb-2">
                          {cat.promo.badge}
                        </span>
                        <h4 className="text-xs font-bold text-slate-900 leading-snug">{cat.promo.title}</h4>
                        <p className="text-[11px] text-slate-500 mt-1">{cat.promo.desc}</p>
                      </div>
                      <div className="mt-3 overflow-hidden rounded-lg aspect-video bg-white shadow-xs">
                        <img src={cat.promo.img} alt="" className="w-full h-full object-cover" />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="flex items-center gap-3 text-xs font-semibold">
            <Link
              to="/catalog?inStock=true"
              className="flex items-center gap-1 text-emerald-700 hover:text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg transition"
            >
              <FiBox className="text-xs" />
              <span>{t('nav.warehouseCatalog')}</span>
            </Link>
            <Link
              to="/catalog?sortBy=rating"
              className="flex items-center gap-1 text-brand-600 hover:text-brand-700 transition"
            >
              <MdLocalFireDepartment className="text-base text-rose-500" />
              <span>{t('home.flashDeals')}</span>
            </Link>
            <span className="text-slate-200">|</span>
            <NavLink
              to="/about"
              className={({ isActive }) =>
                `transition flex items-center gap-1 ${
                  isActive ? 'text-brand-600 font-bold' : 'text-slate-600 hover:text-brand-600'
                }`
              }
            >
              <FiShield className="text-xs text-emerald-600" />
              <span>{t('nav.about')}</span>
            </NavLink>
          </div>
        </div>
      </div>

      {/* 4. MOBILE DRAWER MENU */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-slate-100 shadow-xl max-h-[80vh] overflow-y-auto">
          <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between gap-2">
            {isAuthenticated ? (
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 bg-primary-900 text-white rounded-full flex items-center justify-center font-bold text-sm shrink-0">
                  {user?.name?.[0]?.toUpperCase() || 'U'}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">{user?.name || 'Mijoz'}</p>
                  <p className="text-[11px] text-slate-500 truncate">{user?.phone || user?.email || ''}</p>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-2 bg-brand-500 text-white font-bold text-xs rounded-xl"
                >
                  {t('nav.login')}
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 font-bold text-xs rounded-xl"
                >
                  {t('nav.register')}
                </Link>
              </div>
            )}

            <div className="flex items-center gap-1 text-xs font-bold bg-white p-1 rounded-xl border border-slate-200 shrink-0">
              {languages.map(({ code, short }) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => changeLanguage(code)}
                  className={`px-2 py-1 rounded-lg transition ${
                    activeLang === code ? 'bg-brand-500 text-white' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {short}
                </button>
              ))}
            </div>
          </div>

          <div className="p-3 space-y-1">
            <Link
              to="/catalog"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2.5 py-2.5 px-3 rounded-xl font-bold text-xs text-primary-900 hover:bg-slate-50"
            >
              <FiGrid className="text-brand-500 text-sm" />
              <span>{t('nav.catalog')}</span>
            </Link>

            <Link
              to="/catalog?inStock=true"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2.5 py-2.5 px-3 rounded-xl font-bold text-xs text-emerald-700 hover:bg-emerald-50"
            >
              <FiBox className="text-emerald-600 text-sm" />
              <span>{t('nav.warehouseCatalog')}</span>
            </Link>

            {megaCategories.map((cat, idx) => (
              <div key={cat.id}>
                <button
                  type="button"
                  onClick={() => setMobileExpanded(mobileExpanded === idx ? null : idx)}
                  className="w-full flex items-center justify-between py-2.5 px-3 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <div className="flex items-center gap-2.5">
                    <span className={cat.color}>{cat.icon}</span>
                    <span>{cat.name}</span>
                  </div>
                  <FiChevronDown
                    className={`text-xs text-slate-400 transition-transform ${mobileExpanded === idx ? 'rotate-180' : ''}`}
                  />
                </button>
                {mobileExpanded === idx && (
                  <div className="ml-5 pl-3 border-l-2 border-brand-100 space-y-1 py-1">
                    <Link
                      to={cat.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className="block py-1.5 text-xs font-bold text-brand-600 hover:underline"
                    >
                      {t('home.viewAll')} →
                    </Link>
                    {cat.subs.map((sub, sIdx) => (
                      <Link
                        key={sIdx}
                        to={sub.path}
                        onClick={() => setMobileMenuOpen(false)}
                        className="block py-1.5 text-xs text-slate-600 hover:text-brand-600"
                      >
                        {sub.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            <Link
              to="/tracking"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2.5 py-2.5 px-3 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <FiTruck className="text-brand-500 text-sm" />
              <span>{t('nav.trackPackage')}</span>
            </Link>

            <Link
              to="/about"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2.5 py-2.5 px-3 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <FiHelpCircle className="text-brand-500 text-sm" />
              <span>{t('nav.about')}</span>
            </Link>
          </div>

          {isAuthenticated && (
            <div className="p-3 border-t border-slate-100 space-y-1">
              <Link
                to="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2.5 py-2 px-3 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <FiUser className="text-brand-500" />
                <span>{t('profile.title')}</span>
              </Link>
              <Link
                to="/orders"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2.5 py-2 px-3 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <FiPackage className="text-brand-500" />
                <span>{t('orders.title')}</span>
              </Link>
              {sellerLabel && (
                <Link
                  to="/seller"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2.5 py-2 px-3 rounded-xl text-xs font-bold text-brand-600 hover:bg-brand-50"
                >
                  <FiShoppingBag />
                  <span>{t(sellerLabel)}</span>
                </Link>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 py-2 px-3 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 text-left"
              >
                <FiLogOut />
                <span>{t('nav.logout')}</span>
              </button>
            </div>
          )}
        </div>
      )}

    </header>
  );
};

export default Navbar;
