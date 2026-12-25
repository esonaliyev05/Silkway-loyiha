import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../store/useAuthStore';
import { ErrorMessage, Message } from './ui';

/** Mehmonga kirish taklifi ko'rsatadi */
const RequireLogin = ({ children }) => {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const { isAuthenticated, initError, init } = useAuthStore();
  if (initError) return <ErrorMessage error={initError} onRetry={init} />;
  if (!isAuthenticated) return <Message icon="lock" title={t('auth.loginRequired')} text={t('mobile.loginPrompt')} action={t('nav.login')} onAction={() => navigation.navigate('Login')} />;
  return children;
};

export default RequireLogin;
