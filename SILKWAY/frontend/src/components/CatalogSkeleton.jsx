import ProductCardSkeleton from './ProductCardSkeleton';

export const CatalogSkeleton = ({ count = 6, withSidebar = false }) => {
  if (!withSidebar) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
        {Array.from({ length: count }).map((_, idx) => (
          <ProductCardSkeleton key={idx} />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
      <div className="hidden lg:block lg:col-span-1 bg-white rounded-3xl p-5 border border-slate-200/80 space-y-4">
        <div className="h-5 w-1/2 bg-slate-100 rounded animate-shimmer" />
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-8 bg-slate-100 rounded-xl animate-shimmer" />
        ))}
        <div className="h-24 bg-slate-100 rounded-xl animate-shimmer" />
      </div>
      <div className="lg:col-span-3 grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
        {Array.from({ length: count }).map((_, idx) => (
          <ProductCardSkeleton key={idx} />
        ))}
      </div>
    </div>
  );
};

export default CatalogSkeleton;
