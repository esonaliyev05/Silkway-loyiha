export const ProfileOrdersSkeleton = ({ type = 'orders' }) => {
  if (type === 'profile') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white rounded-3xl p-6 border border-gray-100 space-y-4">
            <div className="w-24 h-24 rounded-full bg-slate-100 mx-auto animate-shimmer" />
            <div className="h-5 w-40 bg-slate-100 rounded mx-auto animate-shimmer" />
            <div className="h-3 w-32 bg-slate-100 rounded mx-auto animate-shimmer" />
            <div className="grid grid-cols-3 gap-2 pt-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-14 bg-slate-100 rounded-xl animate-shimmer" />
              ))}
            </div>
          </div>
          <div className="bg-white rounded-3xl p-3 border border-gray-100 space-y-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-10 bg-slate-100 rounded-2xl animate-shimmer" />
            ))}
          </div>
        </div>
        <div className="lg:col-span-8 bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 space-y-5">
          <div className="h-6 w-48 bg-slate-100 rounded animate-shimmer" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-12 bg-slate-100 rounded-xl animate-shimmer" />
            ))}
          </div>
          <div className="h-12 bg-slate-100 rounded-xl animate-shimmer" />
          <div className="h-11 w-40 bg-slate-100 rounded-xl animate-shimmer" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-100 animate-shimmer" />
              <div className="space-y-1.5">
                <div className="h-4 w-28 bg-slate-100 rounded animate-shimmer" />
                <div className="h-3 w-24 bg-slate-100 rounded animate-shimmer" />
              </div>
            </div>
            <div className="h-7 w-32 bg-slate-100 rounded-full animate-shimmer" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[1, 2].map((j) => (
              <div key={j} className="h-20 bg-slate-100 rounded-xl animate-shimmer" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default ProfileOrdersSkeleton;
