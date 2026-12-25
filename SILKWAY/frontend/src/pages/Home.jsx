import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  FiTruck,
  FiShield,
  FiPackage,
  FiRefreshCw,
  FiArrowRight,
  FiChevronLeft,
  FiChevronRight,
  FiCheck,
  FiClock,
  FiAward,
  FiBox,
} from 'react-icons/fi';
import { HiSparkles, HiFire } from 'react-icons/hi2';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination, Navigation } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';

import { productService } from '../services/productService';
import ErrorState from '../components/ErrorState';
import ProductCard from '../components/ProductCard';
import ProductCardSkeleton from '../components/ProductCardSkeleton';

const HERO_SLIDES = [
  {
    id: 1,
    badge: 'home.heroBadge',
    title1: 'home.heroTitle1',
    title2: 'home.heroTitle2',
    desc: 'home.heroDesc',
    cta: 'home.startShopping',
    ctaLink: '/catalog',
    img: '/images/hero-shopping.webp',
    tag: 'home.heroTag',
  },
  {
    id: 2,
    badge: 'home.slide2Title',
    title1: 'home.fastDelivery',
    title2: 'home.fastDeliveryDesc',
    desc: 'home.heroDesc',
    cta: 'nav.warehouseCatalog',
    ctaLink: '/catalog?inStock=true',
    img: '/images/hero-delivery.webp',
    tag: 'home.fastDeliveryDesc',
  },
  {
    id: 3,
    badge: 'home.slide3Title',
    title1: 'home.qualityControl',
    title2: 'home.qualityControlDesc',
    desc: 'home.heroDesc',
    cta: 'home.startShopping',
    ctaLink: '/catalog?sortBy=rating',
    img: '/images/hero-payment.webp',
    tag: 'home.qualityControlDesc',
  },
];

const TAB_FILTERS = {
  all: { limit: 10 },
  inStock: { inStockOnly: true },
  electronics: { category: 'Elektronika' },
  clothing: { category: 'Kiyim' },
  home: { category: 'Uy' },
  discount: { discountOnly: true },
};
const FLASH_FILTERS = { discountOnly: true, limit: 6 };

const Home = () => {
  const { t } = useTranslation();
  const [timeLeft, setTimeLeft] = useState({ hours: 7, minutes: 34, seconds: 48 });
  const [activeTab, setActiveTab] = useState('all');

  const flashQuery = useQuery({
    queryKey: ['products', FLASH_FILTERS],
    queryFn: () => productService.getProducts(FLASH_FILTERS),
  });
  const recommendedQuery = useQuery({
    queryKey: ['products', TAB_FILTERS[activeTab]],
    queryFn: () => productService.getProducts(TAB_FILTERS[activeTab]),
  });
  const { data: storeCategories } = useQuery({
    queryKey: ['categories'],
    queryFn: productService.getCategories,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 12, minutes: 0, seconds: 0 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const categories = [
    { name: 'Smartfonlar', category: 'Elektronika', sub: 'smartphones', img: '/images/smartphones.webp' },
    { name: 'Noutbuklar', category: 'Elektronika', sub: 'laptops', img: '/images/laptops.webp' },
    { name: 'Kiyimlar', category: 'Kiyim', img: '/images/clothing.webp' },
    { name: 'Poyabzallar', category: 'Kiyim', sub: 'shoes', img: '/images/shoes.webp' },
    { name: 'Uy jihozlari', category: 'Uy', img: '/images/home.webp' },
    { name: "Go'zallik", category: 'Goʻzallik', img: '/images/beauty.webp' },
    { name: 'Quloqchinlar', category: 'Elektronika', sub: 'headphones', img: '/images/headphones.webp' },
    { name: 'Sport & Fitnes', category: 'Sport', img: '/images/sport.webp' },
  ];

  const productsCount = ({ category, sub }) => {
    const found = storeCategories?.find((c) => c.slug === category);
    if (!found) return null;
    return sub ? found.subCategories.find((s) => s.slug === sub)?.productsCount ?? 0 : found.productsCount;
  };

  const pad = (n) => String(n).padStart(2, '0');

  const tabs = [
    { key: 'all', label: t('home.all') },
    { key: 'inStock', label: t('home.inStockTab') },
    { key: 'electronics', label: t('nav.electronics') },
    { key: 'clothing', label: t('nav.clothing') },
    { key: 'home', label: t('nav.home') },
    { key: 'discount', label: t('home.discounts') },
  ];

  return (
    <div className="bg-[#F8FAFC] pb-24 md:pb-16 font-sans space-y-10 sm:space-y-14">

      {/* 1. HERO CAROUSEL */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-16 pt-4 sm:pt-6">
        <div className="relative rounded-3xl overflow-hidden shadow-card">
          <Swiper
            modules={[Autoplay, Pagination, Navigation]}
            autoplay={{ delay: 5000, disableOnInteraction: false, pauseOnMouseEnter: true }}
            pagination={{ clickable: true, dynamicBullets: true }}
            navigation={{ nextEl: '.hero-next-btn', prevEl: '.hero-prev-btn' }}
            loop
            speed={600}
            className="hero-swiper"
          >
            {HERO_SLIDES.map((slide) => (
              <SwiperSlide key={slide.id}>
                <div className="relative bg-primary-950 text-white min-h-[380px] sm:min-h-[440px] flex items-center overflow-hidden">
                  <img
                    src={slide.img}
                    alt=""
                    className="absolute inset-0 w-full h-full object-cover object-center opacity-30 scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-primary-950 via-primary-950/85 to-primary-950/30" />

                  <div className="relative z-10 max-w-7xl w-full mx-auto px-6 sm:px-12 lg:px-16 py-10 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    <div className="lg:col-span-8 space-y-4 sm:space-y-5">
                      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider border border-white/15 bg-white/10 backdrop-blur-xs">
                        <HiSparkles className="text-brand-400 text-sm" />
                        <span className="text-brand-300">{t(slide.badge)}</span>
                        <span className="text-slate-400">•</span>
                        <span className="text-slate-200">{t(slide.tag)}</span>
                      </div>

                      <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-[1.15]">
                        {t(slide.title1)}{' '}
                        <span className="text-brand-500">{t(slide.title2)}</span>
                      </h1>

                      <p className="text-slate-300 text-xs sm:text-sm lg:text-base max-w-xl leading-relaxed">
                        {t(slide.desc)}
                      </p>

                      <div className="flex flex-wrap items-center gap-3 pt-2">
                        <Link
                          to={slide.ctaLink}
                          className="px-6 py-3.5 bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white font-extrabold text-xs sm:text-sm rounded-xl transition-all shadow-md hover:shadow-lg flex items-center gap-2 btn-press"
                        >
                          <span>{t(slide.cta)}</span>
                          <FiArrowRight className="text-base" />
                        </Link>
                        <a
                          href="#flash-sale"
                          className="px-5 py-3.5 bg-white/10 hover:bg-white/20 active:bg-white/30 text-white font-bold text-xs sm:text-sm rounded-xl border border-white/20 backdrop-blur-xs transition btn-press"
                        >
                          {t('home.flashDeals')}
                        </a>
                      </div>
                    </div>

                    <div className="hidden lg:flex lg:col-span-4 justify-end">
                      <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/20 text-white w-72 space-y-4">
                        <div className="flex items-center gap-3 pb-3 border-b border-white/15">
                          <div className="w-10 h-10 rounded-xl bg-brand-500 text-white flex items-center justify-center font-bold text-lg">
                            <FiAward />
                          </div>
                          <div>
                            <p className="text-xs font-bold">{t('home.officialService')}</p>
                            <p className="text-[11px] text-slate-300">{t('home.officialServiceSub')}</p>
                          </div>
                        </div>
                        <div className="space-y-2 text-xs text-slate-200">
                          {t('home.officialPoints', { returnObjects: true }).map((point) => (
                            <p key={point} className="flex items-center gap-2">
                              <FiCheck className="text-emerald-400 shrink-0" />
                              <span>{point}</span>
                            </p>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>

          <button
            type="button"
            className="hero-prev-btn absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 backdrop-blur-md text-white flex items-center justify-center transition btn-press"
            aria-label={t('common.previous')}
          >
            <FiChevronLeft className="text-lg" />
          </button>
          <button
            type="button"
            className="hero-next-btn absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 backdrop-blur-md text-white flex items-center justify-center transition btn-press"
            aria-label={t('common.next')}
          >
            <FiChevronRight className="text-lg" />
          </button>
        </div>
      </section>

      {/* 2. TRUST BAR */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-16">
        <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-subtle border border-slate-200/80 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {[
            { icon: FiTruck, title: 'home.fastDelivery', desc: 'home.fastDeliveryDesc', color: 'bg-blue-50 text-blue-600' },
            { icon: FiShield, title: 'home.securePayment', desc: 'home.securePaymentDesc', color: 'bg-emerald-50 text-emerald-600' },
            { icon: FiPackage, title: 'home.qualityControl', desc: 'home.qualityControlDesc', color: 'bg-brand-50 text-brand-600' },
            { icon: FiRefreshCw, title: 'home.easyReturn', desc: 'home.easyReturnDesc', color: 'bg-purple-50 text-purple-600' },
          ].map(({ icon: Icon, title, desc, color }) => (
            <div key={title} className="flex items-center gap-3.5">
              <div className={`w-11 h-11 rounded-xl ${color} flex items-center justify-center text-xl shrink-0 shadow-xs`}>
                <Icon />
              </div>
              <div className="min-w-0">
                <h4 className="font-bold text-slate-800 text-xs sm:text-sm truncate">{t(title)}</h4>
                <p className="text-[11px] text-slate-500 mt-0.5 truncate">{t(desc)}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. LOCAL WAREHOUSE BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-16">
        <div className="bg-gradient-to-r from-primary-900 to-primary-950 rounded-2xl p-4 sm:p-6 text-white space-y-4 shadow-card">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <FiTruck className="text-2xl text-brand-400 shrink-0" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-brand-400">{t('home.fastDeliveryDesc')}</p>
                <h3 className="text-sm sm:text-base font-extrabold text-white">
                  {t('home.bannerTitle')}
                </h3>
              </div>
            </div>
            <Link
              to="/catalog?inStock=true"
              className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl transition shrink-0 self-start md:self-auto"
            >
              <FiBox />
              <span>{t('nav.warehouseCatalog')}</span>
              <FiArrowRight />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
            {storeCategories?.map((cat) => (
              <Link
                key={cat.id}
                to={`/catalog?category=${encodeURIComponent(cat.slug)}`}
                className="bg-white/10 hover:bg-white/15 backdrop-blur-xs rounded-xl px-3 py-2 border border-white/10 transition min-w-0"
              >
                <p className="text-xs font-bold text-white truncate">{cat.name}</p>
                <p className="text-[10px] text-slate-300 truncate">{cat.productsCount} {t('common.pieces')}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. POPULAR CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-16 space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-lg sm:text-2xl font-extrabold text-primary-900 tracking-tight">
              {t('home.popularCategories')}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">Eng ko‘p xarid qilinayotgan toifalar</p>
          </div>
          <Link
            to="/catalog"
            className="text-xs font-bold text-brand-600 hover:text-brand-700 hover:underline flex items-center gap-1 shrink-0"
          >
            <span>{t('home.viewAll')}</span>
            <FiArrowRight className="text-xs" />
          </Link>
        </div>

        <Swiper
          slidesPerView={2.3}
          spaceBetween={12}
          breakpoints={{
            480: { slidesPerView: 3.3, spaceBetween: 14 },
            768: { slidesPerView: 4.3, spaceBetween: 16 },
            1024: { slidesPerView: 6, spaceBetween: 16 },
            1280: { slidesPerView: 8, spaceBetween: 16 },
          }}
          className="categories-swiper"
        >
          {categories.map((cat, idx) => (
            <SwiperSlide key={idx}>
              <Link
                to={`/catalog?category=${encodeURIComponent(cat.category)}${cat.sub ? `&sub=${cat.sub}` : ''}`}
                className="group flex flex-col items-center bg-white rounded-2xl p-2.5 sm:p-3 border border-slate-200/80 shadow-subtle hover:shadow-card-hover hover:border-slate-300 transition-all duration-300"
              >
                <div className="w-full aspect-square rounded-xl overflow-hidden bg-slate-100 mb-2.5">
                  <img
                    src={cat.img}
                    alt={cat.name}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <span className="text-xs font-bold text-slate-800 text-center group-hover:text-brand-600 transition-colors truncate w-full">
                  {cat.name}
                </span>
                <span className="text-[10px] text-slate-400 font-medium">{productsCount(cat) ?? '…'} {t('common.pieces')}</span>
              </Link>
            </SwiperSlide>
          ))}
        </Swiper>
      </section>

      {/* 5. FLASH DEALS */}
      <section id="flash-sale" className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-16">
        <div className="bg-gradient-to-r from-rose-600 via-rose-700 to-primary-950 rounded-3xl p-5 sm:p-7 text-white shadow-card mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 bg-white/20 backdrop-blur-xs rounded-2xl flex items-center justify-center text-white text-2xl shadow-inner">
              <HiFire className="animate-bounce" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 text-rose-200 text-[10px] font-extrabold tracking-wider uppercase mb-0.5">
                <span>Shoshiling</span>
                <span>•</span>
                <span>Kunlik Chegirma</span>
              </div>
              <h2 className="text-lg sm:text-2xl font-extrabold text-white tracking-tight">
                {t('home.flashDeals')}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto bg-black/25 backdrop-blur-xs px-3.5 py-2 rounded-2xl border border-white/10">
            <FiClock className="text-brand-400 text-sm" />
            <span className="text-xs text-rose-100 font-medium mr-1">{t('home.endsIn')}</span>
            <div className="flex items-center gap-1 font-mono">
              <div className="bg-white text-rose-600 font-black rounded-lg px-2 py-1 text-sm shadow-xs">
                {pad(timeLeft.hours)}
              </div>
              <span className="text-white font-bold">:</span>
              <div className="bg-white text-rose-600 font-black rounded-lg px-2 py-1 text-sm shadow-xs">
                {pad(timeLeft.minutes)}
              </div>
              <span className="text-white font-bold">:</span>
              <div className="bg-white text-rose-600 font-black rounded-lg px-2 py-1 text-sm shadow-xs">
                {pad(timeLeft.seconds)}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {flashQuery.isPending
            ? [1, 2, 3, 4, 5, 6].map((i) => <ProductCardSkeleton key={i} />)
            : flashQuery.data?.items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
        </div>
        {flashQuery.isError && (
          <ErrorState message={flashQuery.error.message} onRetry={flashQuery.refetch} />
        )}
      </section>

      {/* 6. DUAL PROMO BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-16 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-950 via-emerald-900 to-primary-900 p-6 sm:p-8 text-white flex flex-col justify-between min-h-[190px] shadow-card group">
          <div className="relative z-10 max-w-sm space-y-2">
            <span className="inline-block bg-emerald-500 text-white text-[10px] font-black px-2.5 py-1 rounded-md tracking-wider uppercase">
              {t('home.fastDeliveryDesc')}
            </span>
            <h3 className="text-xl sm:text-2xl font-extrabold text-white leading-tight">
              {t('home.warehousePromoTitle')}
            </h3>
            <p className="text-emerald-100/80 text-xs leading-relaxed">
              {t('home.warehousePromoDesc')}
            </p>
          </div>
          <div className="pt-4 relative z-10">
            <Link
              to="/catalog?inStock=true"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs rounded-xl shadow-xs transition btn-press"
            >
              <span>{t('home.viewAll')}</span>
              <FiArrowRight />
            </Link>
          </div>
          <img
            src="/images/headphones.webp"
            alt=""
            className="absolute right-[-20px] bottom-[-20px] w-48 h-48 object-cover rounded-full opacity-25 group-hover:scale-110 transition-transform duration-500 pointer-events-none"
          />
        </div>

        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-primary-900 p-6 sm:p-8 text-white flex flex-col justify-between min-h-[190px] shadow-card group">
          <div className="relative z-10 max-w-sm space-y-2">
            <span className="inline-block bg-cyan-500 text-white text-[10px] font-black px-2.5 py-1 rounded-md tracking-wider uppercase">
              {t('nav.becomeSeller')}
            </span>
            <h3 className="text-xl sm:text-2xl font-extrabold text-white leading-tight">
              {t('home.sellerPromoTitle')}
            </h3>
            <p className="text-slate-300 text-xs leading-relaxed">
              {t('home.sellerPromoDesc')}
            </p>
          </div>
          <div className="pt-4 relative z-10">
            <Link
              to="/seller"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-cyan-500 hover:bg-cyan-600 text-white font-bold text-xs rounded-xl shadow-xs transition btn-press"
            >
              <span>{t('nav.becomeSeller')}</span>
              <FiArrowRight />
            </Link>
          </div>
          <img
            src="/images/shoes.webp"
            alt=""
            className="absolute right-[-20px] bottom-[-20px] w-48 h-48 object-cover rounded-full opacity-25 group-hover:scale-110 transition-transform duration-500 pointer-events-none"
          />
        </div>
      </section>

      {/* 7. RECOMMENDED FOR YOU */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-16 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-2xl font-extrabold text-primary-900 tracking-tight">
              {t('home.recommendedForYou')}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">{t('home.recommendedDesc')}</p>
          </div>

          <Link
            to="/catalog"
            className="text-xs font-bold text-brand-600 hover:text-brand-700 hover:underline flex items-center gap-1 self-start sm:self-auto"
          >
            <span>{t('home.viewAll')}</span>
            <FiArrowRight className="text-xs" />
          </Link>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`shrink-0 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 btn-press ${
                activeTab === tab.key
                  ? 'bg-primary-900 text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
          {recommendedQuery.isPending
            ? [1, 2, 3, 4, 5].map((i) => <ProductCardSkeleton key={i} />)
            : recommendedQuery.data?.items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
        </div>
        {recommendedQuery.isError && (
          <ErrorState message={recommendedQuery.error.message} onRetry={recommendedQuery.refetch} />
        )}
      </section>

      {/* 8. HOW IT WORKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-16">
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/80 shadow-subtle space-y-8">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-brand-600 font-extrabold text-xs uppercase tracking-wider">{t('home.howKicker')}</span>
            <h3 className="text-xl sm:text-2xl font-extrabold text-primary-900">{t('home.howTitle')}</h3>
            <p className="text-xs sm:text-sm text-slate-500">{t('home.howSubtitle')}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {t('home.howSteps', { returnObjects: true }).map((item, i) => (
              <div key={item.title} className="bg-slate-50 rounded-2xl p-5 border border-slate-100 flex flex-col justify-between space-y-3 relative overflow-hidden group hover:bg-brand-50/40 hover:border-brand-200 transition-colors">
                <span className="text-3xl font-black text-slate-200 group-hover:text-brand-200 transition-colors absolute right-3 top-3">
                  0{i + 1}
                </span>
                <span className="text-3xl">{['🛒', '📞', '📦', '🏠'][i]}</span>
                <div>
                  <h4 className="font-extrabold text-sm text-primary-900">{item.title}</h4>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
