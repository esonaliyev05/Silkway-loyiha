import brandLogo from '../assets/icons/brand-logo.svg';

export const Loader = ({ fullScreen = false, text = 'Yuklanmoqda...', size = 'default' }) => {
  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 bg-white/90 backdrop-blur-xs flex flex-col items-center justify-center p-4 select-none">
        <div className="relative flex items-center justify-center">
          <div className="w-16 h-16 rounded-2xl border-2 border-brand-100 border-t-brand-500 animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <img src={brandLogo} alt="Silkway" className="w-9 h-9 object-contain rounded-lg animate-pulse" />
          </div>
        </div>
        <p className="mt-4 text-xs font-bold text-slate-600 tracking-wider uppercase">
          {text}
        </p>
      </div>
    );
  }

  const sizeClasses = {
    sm: 'w-5 h-5 border-2',
    default: 'w-8 h-8 border-2',
    lg: 'w-12 h-12 border-2',
  }[size] || 'w-8 h-8 border-2';

  return (
    <div className="py-8 flex flex-col items-center justify-center gap-3">
      <div className={`${sizeClasses} rounded-full border-slate-200 border-t-brand-500 animate-spin`} />
      {text && <span className="text-xs font-semibold text-slate-500">{text}</span>}
    </div>
  );
};

export default Loader;
