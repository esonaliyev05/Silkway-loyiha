export const ProductCardSkeleton = () => {
  return (
    <div className="bg-white rounded-2xl p-3 sm:p-4 border border-slate-100 shadow-card flex flex-col justify-between overflow-hidden">
      <div>
        <div className="w-full aspect-square bg-slate-100 rounded-xl mb-3 animate-shimmer" />
        <div className="flex items-center justify-between mb-2">
          <div className="h-2.5 bg-slate-100 rounded-md w-1/3 animate-shimmer" />
          <div className="h-2.5 bg-slate-100 rounded-md w-1/4 animate-shimmer" />
        </div>
        <div className="h-3.5 bg-slate-100 rounded-md w-full mb-1.5 animate-shimmer" />
        <div className="h-3.5 bg-slate-100 rounded-md w-4/5 mb-3 animate-shimmer" />
        <div className="flex items-center gap-1.5 mb-3">
          <div className="w-3 h-3 bg-slate-100 rounded-full animate-shimmer" />
          <div className="h-2.5 bg-slate-100 rounded-md w-16 animate-shimmer" />
        </div>
      </div>

      <div className="space-y-2.5 pt-2 border-t border-slate-50">
        <div>
          <div className="h-4 bg-slate-100 rounded-md w-28 mb-1 animate-shimmer" />
          <div className="h-2.5 bg-slate-100 rounded-md w-16 animate-shimmer" />
        </div>
        <div className="h-9 bg-slate-100 rounded-xl w-full animate-shimmer" />
      </div>
    </div>
  );
};

export default ProductCardSkeleton;
