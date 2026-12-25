import { createBrowserRouter, Outlet } from 'react-router-dom';
import RootLayout from '../layouts/RootLayout';
import AuthLayout from '../layouts/AuthLayout';
import Loader from '../components/Loader';
import ProtectedRoute from '../components/ProtectedRoute';
import Home from '../pages/Home';
import NotFound from '../pages/NotFound';

/** Sahifa kodi faqat ochilganda yuklanadi */
const page = (load) => async () => ({ Component: (await load()).default });

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    errorElement: <NotFound />,
    hydrateFallbackElement: <Loader fullScreen />,
    children: [
      { index: true, element: <Home /> },
      { path: 'about', lazy: page(() => import('../pages/About')) },
      { path: 'catalog', lazy: page(() => import('../pages/Catalog')) },
      { path: 'product/:id', lazy: page(() => import('../pages/ProductDetail')) },
      { path: 'tracking', lazy: page(() => import('../pages/Tracking')) },
      {
        element: (
          <ProtectedRoute>
            <Outlet />
          </ProtectedRoute>
        ),
        children: [
          { path: 'favorites', lazy: page(() => import('../pages/Favorites')) },
          { path: 'cart', lazy: page(() => import('../pages/Cart')) },
          { path: 'checkout', lazy: page(() => import('../pages/Checkout')) },
          { path: 'profile', lazy: page(() => import('../pages/Profile')) },
          { path: 'orders', lazy: page(() => import('../pages/Orders')) },
          { path: 'seller', lazy: page(() => import('../pages/Seller')) },
        ],
      },
      { path: '*', element: <NotFound /> },
    ],
  },
  {
    element: <AuthLayout />,
    hydrateFallbackElement: <Loader fullScreen />,
    children: [
      { path: 'login', lazy: page(() => import('../pages/Login')) },
      { path: 'register', lazy: page(() => import('../pages/Register')) },
    ],
  },
]);
