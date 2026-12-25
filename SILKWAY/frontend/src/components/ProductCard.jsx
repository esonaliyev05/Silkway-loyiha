import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FiStar, FiHeart, FiShoppingCart, FiCheck, FiTruck } from 'react-icons/fi';
import { useFavoritesStore } from '../store/useFavoritesStore';
import { useShopActions } from '../hooks/useShopActions';
import SafeImage from './SafeImage';

export const ProductCard = ({ product }) => {
  const { t } = useTranslation();
  const isFav = useFavoritesStore((state) => state.items.some((p) => p.id === product?.id));
  const { addProduct, toggleWishlist } = useShopActions();
  const [isAdding, setIsAdding] = useState(false);

  if (!product) return null;

  const mainImage = product.images?.[0] || product.image;
  const reviewsTotal = product.reviewsCount ?? 0;
  const stockCount = Number(product.stock ?? 0);
  const isOutOfStock = stockCount <= 0;

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isAdding) return;
    setIsAdding(true);
    await addProduct(product);
    setIsAdding(false);
  };

  const handleToggleFav = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  return (
    <div className="group relative bg-white rounded-2xl border border-slate-200/80 shadow-subtle hover:shadow-card-hover hover:border-slate-300 transition-all duration-300 flex flex-col justify-between overflow-hidden">
      <div>
        {/* Image Box */}
        <div className="relative w-full aspect-square bg-slate-50 overflow-hidden">
          <Link to={`/product/${product.id}`} className="block w-full h-full">
            <SafeImage
              src={mainImage}
              alt={product.name}
              className={`w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out ${
                isOutOfStock ? 'opacity-60 grayscale-[30%]' : ''
              }`}
            />
          </Link>

          {/* Badges Overlay */}
          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 items-start pointer-events-none">
            {product.discount && (
              <span className="bg-rose-500 text-white text-[10px] font-extrabold px-2 py-0.5 rounded-md shadow-xs">
                {typeof product.discount === 'number' ? `-${product.discount}%` : product.discount}
              </span>
            )}
            {product.badge && (
              <span className="text-[9px] font-extrabold px-1.5 py-0.5 rounded-md shadow-xs bg-emerald-600 text-white">
                {product.badge}
              </span>
            )}
          </div>

          {/* Store Tag */}
          <span className="absolute bottom-2.5 left-2.5 bg-white/95 backdrop-blur-xs text-slate-700 text-[9px] font-extrabold px-1.5 py-0.5 rounded shadow-xs tracking-wider border border-slate-100 uppercase max-w-[60%] truncate">
            {product.storeName}
          </span>

          {/* Out of stock overlay badge */}
          {isOutOfStock && (
            <span className="absolute bottom-2.5 right-2.5 bg-rose-600 text-white text-[9px] font-extrabold px-2 py-0.5 rounded shadow-xs">
              {t('product.outOfStock')}
            </span>
          )}

          {/* Wishlist Button */}
          <button
            type="button"
            onClick={handleToggleFav}
            aria-label={t('product.addToWishlist')}
            className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 shadow-sm ${
              isFav
                ? 'bg-rose-500 text-white shadow-rose-200'
                : 'bg-white/90 text-slate-500 hover:text-rose-500 hover:bg-white hover:scale-105'
            }`}
          >
            <FiHeart className={`text-sm transition-transform ${isFav ? 'fill-current scale-110' : ''}`} />
          </button>
        </div>

        {/* Product Details */}
        <div className="p-3 sm:p-4">
          <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium mb-1.5 gap-1">
            <span className="text-brand-600 font-semibold truncate">{product.category}</span>
            <span className="flex items-center gap-0.5 font-semibold text-[10px] shrink-0 text-emerald-600">
              <FiTruck className="text-xs" /> {product.deliveryDays}
            </span>
          </div>

          <Link to={`/product/${product.id}`} className="block group-hover:text-brand-600 transition-colors">
            <h3 className="text-xs sm:text-[13px] font-semibold text-slate-800 line-clamp-2 leading-snug h-[34px] sm:h-[38px] mb-2">
              {product.name}
            </h3>
          </Link>

          <div className="flex items-center justify-between gap-1.5 text-xs mb-2.5">
            {reviewsTotal > 0 ? (
              <div className="flex items-center gap-1">
                <div className="flex items-center text-amber-500">
                  <FiStar className="fill-current text-xs" />
                  <span className="font-bold text-[11px] text-slate-700 ml-1">{product.rating}</span>
                </div>
                <span className="text-slate-300">•</span>
                <span className="text-[11px] text-slate-400">({reviewsTotal})</span>
              </div>
            ) : (
              <span className="text-[11px] text-slate-400">{t('product.noReviews')}</span>
            )}
            {!isOutOfStock && (
              <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                {stockCount} {t('common.pieces')}
              </span>
            )}
          </div>

          {/* Price Section */}
          <div className="space-y-0.5">
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-sm sm:text-base font-extrabold text-primary-900 tracking-tight">
                {Number(product.price).toLocaleString()} <span className="text-xs font-semibold">{t('common.som')}</span>
              </span>
              {product.oldPrice && (
                <span className="text-[11px] text-slate-400 line-through">
                  {Number(product.oldPrice).toLocaleString()}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="px-3 pb-3 sm:px-4 sm:pb-4 pt-0">
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={isAdding || isOutOfStock}
          className={`w-full py-2.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all btn-press shadow-xs ${
            isOutOfStock
              ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
              : isAdding
              ? 'bg-emerald-600 text-white'
              : 'bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white shadow-brand-500/20'
          }`}
        >
          {isOutOfStock ? (
            <span>{t('product.outOfStock')}</span>
          ) : isAdding ? (
            <>
              <FiCheck className="text-sm stroke-[3]" />
              <span>{t('home.addedToCart')}</span>
            </>
          ) : (
            <>
              <FiShoppingCart className="text-sm" />
              <span>{t('home.addToCart')}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
