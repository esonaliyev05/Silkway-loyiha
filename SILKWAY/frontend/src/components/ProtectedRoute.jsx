import { useTranslation } from 'react-i18next';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import ErrorState from './ErrorState';
import Loader from './Loader';

const ProtectedRoute = ({ children }) => {
  const { t } = useTranslation();
  const { isAuthenticated, isInitializing, initError, init } = useAuthStore();
  const location = useLocation();

  if (isInitializing) {
    return <Loader text={t('common.loading')} />;
  }

  if (initError) {
    return <ErrorState message={initError} onRetry={init} />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

export default ProtectedRoute;
