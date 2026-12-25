import { useEffect } from 'react';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import ErrorState from './components/ErrorState';
import Loader from './components/Loader';
import Layout from './components/Layout';
import { ToastContainer } from './components/ToastContainer';
import { isBoss } from './lib/roles';
import Login from './pages/Login';
import { useAuthStore } from './store/useAuthStore';

/** Sahifa kodi faqat ochilganda yuklanadi */
const page = (load) => async () => ({ Component: (await load()).default });

/** Menejerga ko'rsatilmaydi; ma'lumotni server ham bermaydi (403) */
const bossPage = (load) => async () => {
  const { default: Page } = await load();
  const BossOnly = () => (useAuthStore((s) => isBoss(s.user)) ? <Page /> : <Navigate to="/" replace />);
  return { Component: BossOnly };
};

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    errorElement: <ErrorState message="Sahifa ochilmadi" onRetry={() => window.location.assign('/')} />,
    hydrateFallbackElement: <Loader />,
    children: [
      { index: true, lazy: page(() => import('./pages/Dashboard')) },
      { path: 'orders', lazy: page(() => import('./pages/Orders')) },
      { path: 'products', lazy: page(() => import('./pages/Products')) },
      { path: 'categories', lazy: page(() => import('./pages/Categories')) },
      { path: 'warehouses', lazy: page(() => import('./pages/Warehouses')) },
      { path: 'couriers', lazy: page(() => import('./pages/Couriers')) },
      { path: 'customers', lazy: page(() => import('./pages/Customers')) },
      { path: 'sellers', lazy: page(() => import('./pages/Sellers')) },
      { path: 'finance', lazy: bossPage(() => import('./pages/Finance')) },
      { path: 'managers', lazy: bossPage(() => import('./pages/Managers')) },
      { path: 'settings', lazy: bossPage(() => import('./pages/Settings')) },
      { path: 'telegram', lazy: bossPage(() => import('./pages/Telegram')) },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]);

const App = () => {
  const { user, isInitializing, initError, init } = useAuthStore();
  useEffect(() => {
    init();
  }, [init]);

  let content = <RouterProvider router={router} />;
  if (isInitializing) content = <Loader fullScreen />;
  else if (initError) content = <ErrorState message={initError} onRetry={init} />;
  else if (!user) content = <Login />;

  return (
    <>
      {content}
      <ToastContainer />
    </>
  );
};

export default App;
