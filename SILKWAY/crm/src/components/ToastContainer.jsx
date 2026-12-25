import { useToastStore } from '../store/useToastStore';
import { FiCheckCircle, FiAlertCircle, FiInfo, FiX } from 'react-icons/fi';

export const ToastContainer = () => {
  const { toasts, removeToast } = useToastStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-20 sm:bottom-6 right-4 sm:right-6 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-2 sm:px-0">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-center justify-between gap-3 p-4 rounded-2xl shadow-card border text-xs sm:text-sm font-semibold transition transform translate-y-0 backdrop-blur-md animate-in fade-in slide-in-from-bottom-2 duration-300 ${
            toast.type === 'success'
              ? 'bg-primary-900 text-white border-primary-800 shadow-xl'
              : toast.type === 'error'
              ? 'bg-rose-600 text-white border-rose-700 shadow-xl'
              : 'bg-white text-primary-900 border-gray-200 shadow-card'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {toast.type === 'success' ? (
              <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                <FiCheckCircle className="text-base" />
              </span>
            ) : toast.type === 'error' ? (
              <span className="w-6 h-6 rounded-full bg-white/20 text-white flex items-center justify-center shrink-0">
                <FiAlertCircle className="text-base" />
              </span>
            ) : (
              <span className="w-6 h-6 rounded-full bg-brand-50 text-brand-500 flex items-center justify-center shrink-0">
                <FiInfo className="text-base" />
              </span>
            )}
            <span className="leading-snug">{toast.message}</span>
          </div>

          <button
            type="button"
            onClick={() => removeToast(toast.id)}
            className="text-gray-400 hover:text-white p-1 rounded-lg transition shrink-0"
            aria-label="Yopish"
          >
            <FiX className="text-sm" />
          </button>
        </div>
      ))}
    </div>
  );
};
