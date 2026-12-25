import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  FiHeart,
  FiShoppingCart,
  FiTruck,
  FiShield,
  FiZap,
  FiCheck,
  FiMinus,
  FiPlus,
  FiShare2,
  FiMapPin,
  FiBox,
  FiArrowRight,
  FiStar,
} from 'react-icons/fi';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Thumbs, Navigation, Pagination, Zoom } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/thumbs';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/zoom';

import { productService } from '../services/productService';
import { useFavoritesStore } from '../store/useFavoritesStore';
import { useToastStore } from '../store/useToastStore';
import { useShopActions } from '../hooks/useShopActions';
import ErrorState from '../components/ErrorState';
import ProductCard from '../components/ProductCard';
import ProductDetailSkeleton from '../components/ProductDetailSkeleton';
import ProductReviews from '../components/ProductReviews';
import SafeImage from '../components/SafeImage';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [thumbsSwiper, setThumbsSwiper] = useState(null);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedVariant, setSelectedVariant] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('desc');

  const { addProduct, toggleWishlist } = useShopActions();
  const isFav = useFavoritesStore((state) => state.items.some((p) => p.id === Number(id)));
  const addToast = useToastStore((state) => state.addToast);

  const {
    data: product,
    isPending,
    error,
    refetch,
  } = useQuery({
    queryKey: ['product', id],
    queryFn: () => productService.getProductById(id),
    retry: (count, err) => !err.status && count < 1,
  });

  const relatedFilters = { category: product?.categorySlug, limit: 5 };
  const { data: relatedData } = useQuery({
    queryKey: ['products', relatedFilters],
    queryFn: () => productService.getProducts(relatedFilters),
    enabled: !!product,
  });
  const relatedProducts = (relatedData?.items ?? []).filter((p) => p.id !== product?.id).slice(0, 4);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  // Boshqa mahsulot ochilganda tanlovlar boshidan boshlanadi (qayta yuklashda saqlanadi)
  useEffect(() => {
    setQuantity(1);
    setSelectedColor(product?.colors[0]?.name || 'Standart');
    setSelectedVariant(product?.variants[0] || 'Standart');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product?.id]);

  if (isPending) {
    return <ProductDetailSkeleton />;
  }

  if (error && error.status !== 404 && error.status !== 400) {
    return <ErrorState message={error.message} onRetry={refetch} />;
  }

  if (!product) {
    return (
      <div className="min-h-[70vh] bg-[#F8FAFC] flex flex-col items-center justify-center gap-4 p-8 text-center">
        <div className="text-6xl">🔍</div>
        <h2 className="text-xl font-extrabold text-primary-900">{t('product.notFound')}</h2>
        <Link
          to="/catalog"
          className="px-6 py-3 bg-brand-500 text-white font-bold rounded-xl hover:bg-brand-600 transition shadow-md text-xs"
        >
          {t('product.backToCatalog')}
        </Link>
      </div>
    );
  }

  const stockCount = Number(product.stock ?? 0);
  const isOutOfStock = stockCount <= 0;
  const maxQty = Math.min(99, Math.max(1, stockCount));

  const images = product.images?.length ? product.images : [null];

  const handleAddToCart = () => addProduct(product, quantity, selectedColor, selectedVariant);

  const handleBuyNow = async () => {
    if (await handleAddToCart()) navigate('/checkout');
  };

  const handleToggleFavorite = () => toggleWishlist(product);

  const handleShare = () => {
    if (navigator.share) {
      navigator
        .share({
          title: product.name,
          url: window.location.href,
        })
        .catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      addToast(t('product.shareCopied'), 'success');
    }
  };

  return (
    <div className="bg-[#F8FAFC] min-h-screen pb-28 md:pb-16 font-sans">
      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-16 pt-5 pb-3">
        <div className="flex items-center gap-2 text-xs text-slate-500 flex-wrap">
          <Link to="/" className="hover:text-brand-600 transition">{t('common.home')}</Link>
          <span>/</span>
          <Link to="/catalog" className="hover:text-brand-600 transition">{t('catalog.title')}</Link>
          <span>/</span>
          <Link to={`/catalog?category=${encodeURIComponent(product.categorySlug)}`} className="hover:text-brand-600 transition">
            {product.category}
          </Link>
          <span>/</span>
          <span className="text-primary-900 font-semibold line-clamp-1">{product.name}</span>
        </div>
      </div>

      {/* Main PDP Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">

          {/* LEFT: Gallery */}
          <div className="lg:col-span-5 space-y-3 lg:sticky lg:top-20">
            <div className="relative rounded-3xl overflow-hidden border border-slate-200/80 bg-white shadow-subtle aspect-square">
              <Swiper
                modules={[Thumbs, Navigation, Pagination, Zoom]}
                thumbs={{ swiper: thumbsSwiper && !thumbsSwiper.destroyed ? thumbsSwiper : null }}
                navigation
                pagination={{ clickable: true, dynamicBullets: true }}
                zoom
                loop={images.length > 1}
                className="main-product-swiper w-full h-full"
              >
                {images.map((img, idx) => (
                  <SwiperSlide key={idx}>
                    <div className="swiper-zoom-container w-full h-full bg-slate-50 flex items-center justify-center">
                      <SafeImage
                        src={img}
                        alt={`${product.name} - ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </SwiperSlide>
                ))}
              </Swiper>

              <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5 pointer-events-none">
                {product.discount && (
                  <span className="bg-rose-500 text-white text-xs font-black px-2.5 py-1 rounded-md shadow-xs">
                    {typeof product.discount === 'number' ? `-${product.discount}%` : product.discount}
                  </span>
                )}
                {product.badge && (
                  <span className="text-[10px] font-bold px-2.5 py-1 rounded-md bg-emerald-600 text-white">{product.badge}</span>
                )}
              </div>
            </div>

            {images.length > 1 && (
              <Swiper
                modules={[Thumbs]}
                onSwiper={setThumbsSwiper}
                slidesPerView={Math.min(images.length, 5)}
                spaceBetween={10}
                watchSlidesProgress
                className="thumbs-swiper"
              >
                {images.map((img, idx) => (
                  <SwiperSlide key={idx}>
                    <div className="cursor-pointer rounded-xl overflow-hidden border-2 border-transparent bg-white shadow-xs aspect-square transition-all">
                      <SafeImage src={img} className="w-full h-full object-cover" />
                    </div>
                  </SwiperSlide>
                ))}
              </Swiper>
            )}

            <div className="flex items-center justify-between p-3.5 bg-white rounded-2xl border border-slate-200/80 text-xs text-slate-600 gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-slate-400">{t('product.seller')}:</span>
                <span className="font-semibold text-primary-900 truncate">
                  {product.storeName}
                </span>
              </div>
              {product.sellerId ? (
                <Link to={`/catalog?seller=${product.sellerId}`} className="text-[11px] font-bold text-brand-600 hover:underline shrink-0">
                  {t('product.storeProducts')}
                </Link>
              ) : (
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded shrink-0">{product.sku}</span>
              )}
            </div>
          </div>

          {/* RIGHT: Info & Buying Box */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-extrabold text-brand-600 uppercase tracking-wider bg-brand-50 px-3 py-1 rounded-full">
                  {product.category}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleToggleFavorite}
                    className={`w-9 h-9 rounded-full flex items-center justify-center transition border ${
                      isFav
                        ? 'bg-rose-50 border-rose-300 text-rose-500'
                        : 'bg-white border-slate-200 text-slate-400 hover:text-rose-500'
                    }`}
                    title={isFav ? t('favorites.title') : t('product.addToWishlist')}
                  >
                    <FiHeart className={isFav ? 'fill-current' : ''} />
                  </button>
                  <button
                    type="button"
                    onClick={handleShare}
                    className="w-9 h-9 rounded-full bg-white border border-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition"
                    title="Share"
                  >
                    <FiShare2 className="text-sm" />
                  </button>
                </div>
              </div>

              <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-primary-900 leading-tight">
                {product.name}
              </h1>

              {/* Provenance & Stock Status */}
              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('reviews');
                    document.getElementById('product-tabs')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="flex items-center gap-1 font-bold text-slate-700 hover:text-brand-600"
                >
                  <FiStar className={product.reviewsCount ? 'fill-current text-amber-500' : 'text-slate-400'} />
                  {product.reviewsCount ? `${product.rating} (${product.reviewsCount})` : t('product.noReviews')}
                </button>

                <span className="flex items-center gap-1.5 font-bold px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                  <FiBox />
                  <span>{product.warehouseName}</span>
                </span>

                <span
                  className={`flex items-center gap-1 font-bold ${
                    isOutOfStock ? 'text-rose-600' : 'text-emerald-600'
                  }`}
                >
                  <FiCheck className="stroke-[3]" />
                  {isOutOfStock ? t('product.outOfStock') : `${t('product.inStock')} (${stockCount} ${t('common.pieces')})`}
                </span>

                <span className="text-slate-500 font-medium flex items-center gap-1">
                  <FiTruck className="text-slate-400" /> {product.deliveryDays}
                </span>
              </div>
            </div>

            {/* Price Box */}
            <div className="bg-gradient-to-r from-orange-50/70 via-amber-50/50 to-white rounded-3xl p-5 border border-orange-100/80 space-y-2">
              <div className="flex items-baseline gap-3 flex-wrap">
                <span className="text-3xl sm:text-4xl font-black text-primary-900 tracking-tight">
                  {Number(product.price).toLocaleString()} <span className="text-base font-bold text-slate-600">{t('common.som')}</span>
                </span>
                {product.oldPrice && (
                  <span className="text-sm sm:text-base text-slate-400 line-through">
                    {Number(product.oldPrice).toLocaleString()} {t('common.som')}
                  </span>
                )}
                {product.oldPrice && (
                  <span className="bg-rose-500 text-white text-xs font-black px-2 py-0.5 rounded-md">
                    -{(Number(product.oldPrice) - Number(product.price)).toLocaleString()} {t('common.som')}
                  </span>
                )}
              </div>

            </div>

            {/* Color Selection */}
            {product.colors && product.colors.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-700">{t('product.color')}:</span>
                  <span className="font-extrabold text-primary-900">{selectedColor}</span>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {product.colors.map((color) => {
                    const isSelected = selectedColor === color.name;
                    return (
                      <button
                        key={color.name}
                        type="button"
                        onClick={() => setSelectedColor(color.name)}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition ${
                          isSelected
                            ? 'border-brand-500 bg-brand-50 text-brand-600 ring-2 ring-brand-500/20'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <span className={`w-3.5 h-3.5 rounded-full ${color.bg || 'bg-slate-400'}`} />
                        <span>{color.name}</span>
                        {isSelected && <FiCheck className="text-xs stroke-[3]" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Variant Selection */}
            {product.variants && product.variants.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-700">{t('product.variant')}:</span>
                  <span className="font-extrabold text-primary-900">{selectedVariant}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v) => {
                    const isSelected = selectedVariant === v;
                    return (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setSelectedVariant(v)}
                        className={`px-3.5 py-1.5 rounded-xl border text-xs font-bold transition ${
                          isSelected
                            ? 'border-primary-900 bg-primary-900 text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        {v}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity Selector */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-700">{t('product.quantity')}:</span>
              <div className="flex items-center gap-4 flex-wrap">
                <div className="inline-flex items-center border border-slate-200 rounded-xl bg-white shadow-xs">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1 || isOutOfStock}
                    className="w-9 h-9 flex items-center justify-center text-slate-500 hover:text-slate-800 disabled:opacity-40 transition"
                  >
                    <FiMinus className="text-xs" />
                  </button>
                  <span className="w-10 text-center font-extrabold text-sm text-slate-800">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                    disabled={quantity >= maxQty || isOutOfStock}
                    className="w-9 h-9 flex items-center justify-center text-slate-500 hover:text-slate-800 disabled:opacity-40 transition"
                  >
                    <FiPlus className="text-xs" />
                  </button>
                </div>
                <span className="text-xs text-slate-500">
                  {t('product.lineTotal')}: <strong className="text-primary-900 font-extrabold text-sm">{(product.price * quantity).toLocaleString()} {t('common.som')}</strong>
                </span>
              </div>
            </div>

            {/* Desktop Action Buttons */}
            <div className="hidden sm:grid grid-cols-2 gap-3.5 pt-2">
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={isOutOfStock}
                className={`py-3.5 px-6 font-extrabold text-sm rounded-xl shadow-md transition flex items-center justify-center gap-2 btn-press ${
                  isOutOfStock
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                    : 'bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white'
                }`}
              >
                <FiShoppingCart className="text-lg" />
                <span>{isOutOfStock ? t('product.outOfStock') : t('product.addToCart')}</span>
              </button>
              <button
                type="button"
                onClick={handleBuyNow}
                disabled={isOutOfStock}
                className={`py-3.5 px-6 font-extrabold text-sm rounded-xl shadow-md transition flex items-center justify-center gap-2 btn-press ${
                  isOutOfStock
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                    : 'bg-primary-900 hover:bg-primary-800 active:bg-primary-950 text-white'
                }`}
              >
                <FiZap className="text-lg text-brand-400" />
                <span>{t('product.buyNow')}</span>
              </button>
            </div>

            {/* Delivery & Assurance Card */}
            <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 shadow-subtle space-y-3.5">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                  <FiTruck className="text-base" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-primary-900">
                    {product.warehouseName}
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {t('product.localWarehouseDesc')}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <FiShield className="text-base" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-primary-900">{t('product.advanceGuaranteeTitle')}</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {t('product.advanceGuaranteeDesc')}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                  <FiMapPin className="text-base" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-primary-900">{t('product.nationwideTitle')}</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {t('product.nationwideDesc')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* TABS */}
        <div id="product-tabs" className="mt-12 sm:mt-16 scroll-mt-32">
          <div className="flex border-b border-slate-200 gap-2 overflow-x-auto no-scrollbar">
            {[
              { key: 'desc', label: t('product.description') },
              { key: 'specs', label: t('product.specifications') },
              { key: 'reviews', label: `${t('product.reviews')} (${product.reviewsCount})` },
              { key: 'delivery', label: t('product.deliveryTerms') },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`px-5 py-3 text-xs sm:text-sm font-extrabold whitespace-nowrap border-b-2 transition -mb-px ${
                  activeTab === tab.key
                    ? 'border-brand-500 text-brand-600'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="bg-white rounded-3xl p-6 sm:p-8 mt-4 border border-slate-200/80 shadow-subtle">
            {activeTab === 'desc' && (
              <div className="max-w-3xl space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed">
                <p>{product.description}</p>
              </div>
            )}

            {activeTab === 'specs' && (
              <div className="max-w-2xl space-y-1">
                {Object.keys(product.specs ?? {}).length ? (
                  Object.entries(product.specs).map(([key, val], idx) => (
                    <div
                      key={key}
                      className={`flex justify-between py-2.5 px-3 rounded-lg text-xs ${
                        idx % 2 === 0 ? 'bg-slate-50' : 'bg-white'
                      }`}
                    >
                      <span className="text-slate-500 font-medium">{key}</span>
                      <span className="text-primary-900 font-bold text-right">{val}</span>
                    </div>
                  ))
                ) : (
                  <div className="py-6 text-center text-slate-400 text-xs">
                    {t('product.noSpecs')}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'reviews' && <ProductReviews productId={product.id} />}

            {activeTab === 'delivery' && (
              <div className="max-w-3xl space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-100 space-y-1.5">
                    <p className="font-bold text-emerald-900">{product.warehouseName}</p>
                    <p className="text-xs text-slate-600">{product.deliveryDays}. {t('product.localWarehouseDesc')}</p>
                  </div>
                  <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-100 space-y-1.5">
                    <p className="font-bold text-blue-900">{t('product.nationwideTitle')}</p>
                    <p className="text-xs text-slate-600">{t('product.nationwideDesc')}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-14 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-lg sm:text-xl font-extrabold text-primary-900">
                {t('product.relatedProducts')}
              </h3>
              <Link to="/catalog" className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1">
                <span>{t('home.viewAll')}</span>
                <FiArrowRight className="text-xs" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Mobile Sticky Bottom Action Bar */}
      <div className="sm:hidden fixed bottom-14 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-2.5 flex items-center gap-2.5 shadow-lg">
        <button
          type="button"
          onClick={handleToggleFavorite}
          className={`p-2.5 rounded-xl border ${
            isFav ? 'bg-rose-50 border-rose-300 text-rose-500' : 'bg-white border-slate-200 text-slate-500'
          }`}
        >
          <FiHeart className={isFav ? 'fill-current' : ''} />
        </button>

        <button
          type="button"
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className={`flex-1 py-2.5 font-extrabold text-xs rounded-xl shadow-xs flex items-center justify-center gap-1.5 btn-press ${
            isOutOfStock ? 'bg-slate-200 text-slate-400' : 'bg-brand-500 active:bg-brand-600 text-white'
          }`}
        >
          <FiShoppingCart />
          <span>{isOutOfStock ? t('product.outOfStock') : t('product.addToCart')}</span>
        </button>

        <button
          type="button"
          onClick={handleBuyNow}
          disabled={isOutOfStock}
          className={`flex-1 py-2.5 font-extrabold text-xs rounded-xl shadow-xs flex items-center justify-center gap-1.5 btn-press ${
            isOutOfStock ? 'bg-slate-200 text-slate-400' : 'bg-primary-900 active:bg-primary-950 text-white'
          }`}
        >
          <FiZap className="text-brand-400" />
          <span>{t('product.buyNow')}</span>
        </button>
      </div>
    </div>
  );
};

export default ProductDetail;
