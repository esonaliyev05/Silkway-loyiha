import { FiAlertCircle } from 'react-icons/fi';
import { primaryButton } from '../lib/ui';

const ErrorState = ({ message, onRetry }) => (
  <div className="bg-white rounded-3xl p-10 my-6 text-center border border-slate-200/80 shadow-subtle max-w-md mx-auto space-y-3">
    <FiAlertCircle className="text-3xl text-rose-500 mx-auto" />
    <h3 className="text-lg font-extrabold text-primary-900">Xatolik yuz berdi</h3>
    {message && <p className="text-xs text-slate-500">{message}</p>}
    {onRetry && <button type="button" onClick={onRetry} className={primaryButton}>Qayta urinish</button>}
  </div>
);

export default ErrorState;
