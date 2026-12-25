export const ProductDetailSkeleton = () => {
  return (
    <div className="bg-[#F8FAFC] min-h-screen pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-16 pt-5 pb-4">
        <div className="h-3 w-56 bg-slate-200 rounded-md animate-shimmer" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Gallery Skeleton */}
          <div className="lg:col-span-5 space-y-3">
            <div className="aspect-square w-full bg-white rounded-3xl border border-slate-200/80 p-3">
              <div className="w-full h-full bg-slate-100 rounded-2xl animate-shimmer" />
            </div>
            <div className="grid grid-cols-5 gap-2.5">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="aspect-square rounded-xl bg-slate-100 animate-shimmer" />
              ))}
            </div>
            <div className="h-12 bg-white rounded-2xl border border-slate-200/80 animate-shimmer" />
          </div>

          {/* Info Skeleton */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="h-6 w-28 bg-slate-200 rounded-full animate-shimmer" />
                <div className="flex gap-2">
                  <div className="w-9 h-9 rounded-full bg-slate-200 animate-shimmer" />
                  <div className="w-9 h-9 rounded-full bg-slate-200 animate-shimmer" />
                </div>
              </div>
              <div className="h-8 w-4/5 bg-slate-200 rounded-xl animate-shimmer" />
              <div className="h-8 w-2/3 bg-slate-200 rounded-xl animate-shimmer" />
              <div className="flex gap-3 pt-1">
                <div className="h-6 w-36 bg-slate-200 rounded-lg animate-shimmer" />
                <div className="h-6 w-24 bg-slate-200 rounded-lg animate-shimmer" />
              </div>
            </div>

            <div className="h-28 bg-white rounded-3xl border border-slate-200/80 p-5 space-y-3">
              <div className="h-9 w-52 bg-slate-100 rounded-xl animate-shimmer" />
              <div className="h-5 w-64 bg-slate-100 rounded-lg animate-shimmer" />
            </div>

            <div className="space-y-2.5">
              <div className="h-4 w-24 bg-slate-200 rounded animate-shimmer" />
              <div className="flex gap-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-9 w-24 bg-white border border-slate-200 rounded-xl animate-shimmer" />
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3.5 pt-2">
              <div className="h-12 bg-slate-200 rounded-xl animate-shimmer" />
              <div className="h-12 bg-slate-200 rounded-xl animate-shimmer" />
            </div>

            <div className="h-40 bg-white rounded-2xl border border-slate-200/80 animate-shimmer" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailSkeleton;
