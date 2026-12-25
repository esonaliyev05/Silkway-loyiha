import { useTranslation } from 'react-i18next';
import { FiAlertCircle } from 'react-icons/fi';

const ErrorState = ({ message, onRetry }) => {
  const { t } = useTranslation();
  return (
    <div className="bg-white rounded-3xl p-10 my-6 text-center border border-slate-200/80 shadow-subtle max-w-md mx-auto space-y-3">
      <FiAlertCircle className="text-3xl text-rose-500 mx-auto" />
      <h3 className="text-lg font-extrabold text-primary-900">{t('common.error')}</h3>
      {message && <p className="text-xs text-slate-500">{message}</p>}
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="px-5 py-2.5 bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs rounded-xl transition btn-press"
        >
          {t('common.retry')}
        </button>
      )}
    </div>
  );
};

export default ErrorState;
