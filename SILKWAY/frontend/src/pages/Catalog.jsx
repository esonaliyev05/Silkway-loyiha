import { useState, useEffect } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  FiSearch,
  FiArrowLeft,
  FiArrowRight,
  FiX,
  FiCheck,
  FiSliders,
  FiAlertCircle,
} from 'react-icons/fi';
import { productService } from '../services/productService';
import { deliveryService } from '../services/shopService';
import { useDebounced } from '../hooks/useDebounced';
import ProductCard from '../components/ProductCard';
import CatalogSkeleton from '../components/CatalogSkeleton';

const ITEMS_PER_PAGE = 9;
const MAX_PRICE = 10000000;

const Catalog = () => {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { data: storeCategories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: productService.getCategories,
  });
  const { data: warehouses = [] } = useQuery({
    queryKey: ['warehouses'],
    queryFn: deliveryService.getWarehouses,
  });

  const queryParam = searchParams.get('q') || '';
  const categoryParam = searchParams.get('category') || 'Barchasi';
  const subParam = searchParams.get('sub') || '';
  const warehouseId = searchParams.get('warehouse') || '';
  const sellerId = searchParams.get('seller') || '';
  const inStockOnly = searchParams.get('inStock') === 'true';
  const sortParam = searchParams.get('sortBy') || 'popular';

  const [selectedCategory, setSelectedCategory] = useState(categoryParam);
  const [selectedSub, setSelectedSub] = useState(subParam);
  const [searchTerm, setSearchTerm] = useState(queryParam);
  const [sortBy, setSortBy] = useState(sortParam);
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(10000000);

  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const categories = [
    { label: t('catalog.allCategories'), value: 'Barchasi' },
    ...storeCategories.map((c) => ({ label: c.name, value: c.slug })),
  ];

  const warehouseOptions = [
    { id: '', label: t('catalog.allWarehouses') },
    ...warehouses.map((w) => ({ id: w.id, label: w.name })),
  ];

  // Sync state with URL params cleanly (including clearing when removed)
  useEffect(() => {
    setSelectedCategory(categoryParam);
    setSelectedSub(subParam);
    setSearchTerm(queryParam);
    setSortBy(sortParam);
    setCurrentPage(1);
  }, [categoryParam, subParam, queryParam, warehouseId, sellerId, inStockOnly, sortParam]);

  // Yozish paytida har bir harfga so'rov ketmasligi uchun
  const debouncedSearch = useDebounced(searchTerm.trim());
  const debouncedMin = useDebounced(Number(minPrice) || 0);
  const debouncedMax = useDebounced(Number(maxPrice) || MAX_PRICE);

  const filters = {
    category: selectedCategory,
    sub: selectedSub,
    search: debouncedSearch,
    warehouseId,
    sellerId,
    inStockOnly,
    minPrice: debouncedMin > 0 ? debouncedMin : undefined,
    maxPrice: debouncedMax < MAX_PRICE ? debouncedMax : undefined,
    sortBy,
    page: currentPage,
    limit: ITEMS_PER_PAGE,
  };
  const {
    data,
    isPending: loading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['products', filters],
    queryFn: () => productService.getProducts(filters),
    placeholderData: keepPreviousData,
  });
  const products = data?.items ?? [];
  const total = data?.total ?? 0;
  const totalPages = data?.totalPages ?? 1;
  const safePage = Math.min(currentPage, totalPages);

  const categoryName = storeCategories.find((c) => c.slug === selectedCategory)?.name ?? selectedCategory;

  const updateUrlParam = (key, value, defaultVal = '') => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === defaultVal) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    if (key === 'category') {
      next.delete('sub');
    }
    setSearchParams(next);
  };

  const handleCategoryChange = (catValue) => {
    setSelectedCategory(catValue);
    setSelectedSub('');
    setCurrentPage(1);
    updateUrlParam('category', catValue, 'Barchasi');
    setMobileFilterOpen(false);
  };

  const handleSortChange = (nextSort) => {
    setSortBy(nextSort);
    setCurrentPage(1);
    updateUrlParam('sortBy', nextSort, 'popular');
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setCurrentPage(1);
    updateUrlParam('q', searchTerm.trim(), '');
  };

  const handleResetFilters = () => {
    setSelectedCategory('Barchasi');
    setSelectedSub('');
    setSearchTerm('');
    setMinPrice(0);
    setMaxPrice(10000000);
    setSortBy('popular');
    setCurrentPage(1);
    setSearchParams(new URLSearchParams());
    setMobileFilterOpen(false);
  };

  const goToPage = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 120, behavior: 'smooth' });
  };

  const hasActiveFilters =
    selectedCategory !== 'Barchasi' ||
    selectedSub !== '' ||
    warehouseId !== '' ||
    sellerId !== '' ||
    searchTerm !== '' ||
    inStockOnly ||
    minPrice > 0 ||
    maxPrice < 10000000;

  const renderFilterSections = (isMobile = false) => (
    <>
      {/* Warehouse Filter */}
      <div className="space-y-2">
        <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
          {t('catalog.warehouse')}
        </h4>
        <div className="space-y-1">
          {warehouseOptions.map((src) => (
            <button
              key={src.id}
              type="button"
              onClick={() => {
                updateUrlParam('warehouse', src.id);
                if (isMobile) setMobileFilterOpen(false);
              }}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition flex items-center justify-between ${
                warehouseId === src.id
                  ? 'bg-emerald-50 text-emerald-700 font-bold border border-emerald-200/80'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <span>{src.label}</span>
              {warehouseId === src.id && <FiCheck className="text-emerald-600 text-xs" />}
            </button>
          ))}
        </div>
      </div>

      {/* Category Filter */}
      <div className="space-y-2 pt-3 border-t border-slate-100">
        <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
          {t('catalog.category')}
        </h4>
        <div className="space-y-1">
          {categories.map((cat) => (
            <button
              key={cat.value}
              type="button"
              onClick={() => handleCategoryChange(cat.value)}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition flex items-center justify-between ${
                selectedCategory === cat.value
                  ? 'bg-brand-50 text-brand-600 font-bold'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <span>{cat.label}</span>
              {selectedCategory === cat.value && <FiCheck className="text-brand-600 text-xs" />}
            </button>
          ))}
        </div>
      </div>

      {/* Stock Toggle */}
      <div className="space-y-2.5 pt-3 border-t border-slate-100 text-xs">
        <label className="flex items-center justify-between cursor-pointer text-slate-700 font-semibold">
          <span>{t('catalog.inStockOnly')}</span>
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => updateUrlParam('inStock', e.target.checked ? 'true' : '')}
            className="w-4 h-4 accent-brand-500 rounded cursor-pointer"
          />
        </label>
      </div>

      {/* Price Range */}
      <div className="space-y-3 pt-3 border-t border-slate-100">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-slate-700 uppercase tracking-wider">{t('catalog.priceRange')} ({t('common.som')})</span>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <div>
            <label className="text-[10px] text-slate-400 font-medium">Min:</label>
            <input
              type="number"
              min="0"
              step="50000"
              value={minPrice}
              onChange={(e) => {
                setMinPrice(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-bold text-xs outline-none focus:border-brand-500"
            />
          </div>
          <div>
            <label className="text-[10px] text-slate-400 font-medium">Max:</label>
            <input
              type="number"
              min="100000"
              step="50000"
              value={maxPrice}
              onChange={(e) => {
                setMaxPrice(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-bold text-xs outline-none focus:border-brand-500"
            />
          </div>
        </div>

        <input
          type="range"
          min="100000"
          max="10000000"
          step="100000"
          value={maxPrice}
          onChange={(e) => {
            setMaxPrice(Number(e.target.value));
            setCurrentPage(1);
          }}
          className="w-full accent-brand-500 cursor-pointer"
        />
      </div>
    </>
  );

  return (
    <div className="bg-[#F8FAFC] py-6 sm:py-8 font-sans min-h-screen pb-24 md:pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-16 space-y-6">

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-slate-500 flex-wrap">
          <Link to="/" className="hover:text-brand-600 transition">
            {t('common.home')}
          </Link>
          <span>/</span>
          <span className="text-primary-900 font-semibold">{t('catalog.title')}</span>
          {selectedCategory !== 'Barchasi' && (
            <>
              <span>/</span>
              <span className="text-brand-600 font-bold">{categoryName}</span>
            </>
          )}
        </div>

        {/* Top Control Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-primary-900 tracking-tight flex items-center gap-3">
              <span>{t('catalog.title')}</span>
              <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
                {loading ? '…' : total} {t('catalog.results')}
              </span>
            </h1>
            {searchTerm && (
              <p className="text-xs text-slate-500 mt-1">
                &ldquo;{searchTerm}&rdquo; — {t('catalog.searchResults')}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <form onSubmit={handleSearchSubmit} className="relative flex-1 sm:w-64">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder={t('common.search') + '...'}
                className="w-full pl-8 pr-7 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-brand-500 shadow-subtle"
              />
              <FiSearch className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs" />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchTerm('');
                    updateUrlParam('q', '', '');
                  }}
                  aria-label={t('common.close')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
                >
                  <FiX />
                </button>
              )}
            </form>

            <select
              value={sortBy}
              onChange={(e) => handleSortChange(e.target.value)}
              className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none focus:border-brand-500 shadow-subtle cursor-pointer"
            >
              <option value="popular">{t('catalog.sortByDefault')}</option>
              <option value="cheap">{t('catalog.sortByPriceAsc')}</option>
              <option value="expensive">{t('catalog.sortByPriceDesc')}</option>
              <option value="rating">{t('catalog.sortByRating')}</option>
              <option value="new">{t('catalog.sortByNew')}</option>
            </select>

            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="lg:hidden px-3.5 py-2 bg-primary-900 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs btn-press"
            >
              <FiSliders className="text-xs text-brand-400" />
              <span>{t('catalog.filters')}</span>
            </button>
          </div>
        </div>

        {/* Active Filters Pill Bar */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
            <span className="text-slate-400 font-medium">{t('catalog.filters')}:</span>

            {warehouseId && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 font-bold border border-emerald-200/60">
                {warehouseOptions.find((w) => w.id === warehouseId)?.label}
                <button type="button" onClick={() => updateUrlParam('warehouse', '')} className="hover:text-rose-600 ml-1">
                  <FiX />
                </button>
              </span>
            )}

            {selectedCategory !== 'Barchasi' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-brand-50 text-brand-700 font-bold border border-brand-200/60">
                {categoryName}
                <button type="button" onClick={() => handleCategoryChange('Barchasi')} className="hover:text-rose-600 ml-1">
                  <FiX />
                </button>
              </span>
            )}

            {sellerId && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-bold border border-blue-200/60">
                {products[0]?.storeName ?? t('product.seller')}
                <button type="button" onClick={() => updateUrlParam('seller', '')} className="hover:text-rose-600 ml-1">
                  <FiX />
                </button>
              </span>
            )}

            {(minPrice > 0 || maxPrice < 10000000) && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-bold border border-slate-200">
                {minPrice.toLocaleString()} - {maxPrice.toLocaleString()} {t('common.som')}
                <button type="button" onClick={() => { setMinPrice(0); setMaxPrice(10000000); }} className="hover:text-rose-600 ml-1">
                  <FiX />
                </button>
              </span>
            )}

            <button
              type="button"
              onClick={handleResetFilters}
              className="text-rose-600 hover:text-rose-700 font-bold underline ml-2"
            >
              {t('catalog.resetFilters')}
            </button>
          </div>
        )}

        {/* Catalog Main Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">

          {/* Desktop Left Sidebar Filters */}
          <div className="hidden lg:block lg:col-span-1 bg-white rounded-3xl p-5 border border-slate-200/80 shadow-subtle space-y-5 sticky top-20">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-extrabold text-sm text-primary-900 flex items-center gap-2">
                <FiSliders className="text-brand-500" />
                <span>{t('catalog.filters')}</span>
              </h3>
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-[11px] text-slate-400 hover:text-rose-600 font-semibold transition"
              >
                {t('catalog.resetFilters')}
              </button>
            </div>
            {renderFilterSections(false)}
          </div>

          {/* Mobile Filter Drawer */}
          {mobileFilterOpen && (
            <div className="fixed inset-0 z-50 flex bg-black/60 backdrop-blur-xs lg:hidden">
              <div className="w-full max-w-xs bg-white h-full p-5 space-y-5 overflow-y-auto ml-auto shadow-2xl">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h3 className="font-extrabold text-sm text-primary-900 flex items-center gap-2">
                    <FiSliders className="text-brand-500" />
                    <span>{t('catalog.filters')}</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => setMobileFilterOpen(false)}
                    className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
                  >
                    <FiX className="text-base" />
                  </button>
                </div>

                {renderFilterSections(true)}

                <div className="pt-4 border-t border-slate-200 space-y-2">
                  <button
                    type="button"
                    onClick={() => setMobileFilterOpen(false)}
                    className="w-full py-3 bg-brand-500 hover:bg-brand-600 text-white font-extrabold text-xs rounded-xl shadow-md transition btn-press"
                  >
                    {total} {t('catalog.results')}
                  </button>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="w-full py-2.5 bg-slate-100 text-slate-700 font-bold text-xs rounded-xl transition"
                  >
                    {t('catalog.resetFilters')}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Right Column: Grid, Error, Empty & Pagination */}
          <div className="lg:col-span-3 space-y-6">
            {loading ? (
              <CatalogSkeleton count={6} />
            ) : error ? (
              <div className="bg-white rounded-3xl p-10 text-center border border-rose-200 shadow-subtle space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 text-2xl flex items-center justify-center mx-auto">
                  <FiAlertCircle />
                </div>
                <h3 className="text-lg font-extrabold text-primary-900">{t('common.error')}</h3>
                <p className="text-xs text-slate-500">{error.message}</p>
                <button
                  type="button"
                  onClick={() => refetch()}
                  className="px-6 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs rounded-xl transition btn-press"
                >
                  {t('common.retry')}
                </button>
              </div>
            ) : total === 0 ? (
              <div className="bg-white rounded-3xl p-10 sm:p-14 text-center border border-slate-200/80 shadow-subtle space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-orange-50 text-brand-500 text-3xl flex items-center justify-center mx-auto">
                  🔍
                </div>
                <h3 className="text-lg font-extrabold text-primary-900">
                  {t('catalog.noResults')}
                </h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  {t('catalog.noResultsDesc')}
                </p>
                <div>
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="px-6 py-3 bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs rounded-xl transition shadow-md btn-press"
                  >
                    {t('catalog.resetFilters')}
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
                {products.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}

            {!loading && !error && totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 pt-6 flex-wrap">
                <button
                  type="button"
                  onClick={() => goToPage(Math.max(1, safePage - 1))}
                  disabled={safePage === 1}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1 shadow-subtle transition ${
                    safePage === 1
                      ? 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                      : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200 btn-press'
                  }`}
                >
                  <FiArrowLeft />
                  <span>{t('common.previous')}</span>
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => goToPage(pageNum)}
                    className={`w-9 h-9 rounded-xl text-xs font-black transition ${
                      safePage === pageNum
                        ? 'bg-primary-900 text-white shadow-xs'
                        : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {pageNum}
                  </button>
                ))}

                <button
                  type="button"
                  onClick={() => goToPage(Math.min(totalPages, safePage + 1))}
                  disabled={safePage === totalPages}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1 shadow-subtle transition ${
                    safePage === totalPages
                      ? 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                      : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200 btn-press'
                  }`}
                >
                  <span>{t('common.next')}</span>
                  <FiArrowRight />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Catalog;
