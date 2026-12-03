import { Suspense, lazy } from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './shared/context/AuthContext';
import { ShellProvider } from './shared/context/ShellContext';
import ShellLayer from './shared/ui/ShellLayer';
import CookieConsent from './shared/ui/CookieConsent';
import FeedbackHost from './shared/ui/FeedbackHost';
import AppErrorBoundary from './shared/ui/AppErrorBoundary';

const Navbar = lazy(() => import('./shared/ui/Navbar'));
const BottomNav = lazy(() => import('./shared/ui/BottomNav'));
const AiFloatingWidget = lazy(() => import('./modules/ai/components/AiFloatingWidget'));

import { authRoutes } from './modules/identity/auth/routes';
import { verificationRoutes } from './modules/identity/verification/routes';
import { notFoundRoute, rootRoute } from './modules/public/shell/routes';
import { appDownloadRoutes } from './modules/public/app-download/routes';
import { directoryRoutes } from './modules/catalog/directory/routes';
import { deliveriesRoutes } from './modules/deliveries/routes';
import { paymentsRoutes } from './modules/finance/payments/routes';
import { aiRoutes } from './modules/ai/routes';
import { teamRoutes } from './modules/identity/team/routes';
import { profileRoutes } from './modules/identity/profile/routes';
import { adminRoutes } from './modules/admin/routes';
import { dashboardRoutes } from './modules/operations/dashboard/routes';
import { landingRoutes } from './modules/public/landing/routes';
import { restaurantRoutes, restaurantLegacyRoutes } from './modules/operations/restaurant/routes';

const allRoutes = [
  ...authRoutes,
  ...verificationRoutes,
  rootRoute,
  ...appDownloadRoutes,
  ...restaurantRoutes,
  ...restaurantLegacyRoutes,
  ...directoryRoutes,
  ...deliveriesRoutes,
  ...paymentsRoutes,
  ...aiRoutes,
  ...teamRoutes,
  ...profileRoutes,
  ...adminRoutes,
  ...dashboardRoutes,
  ...landingRoutes,
  notFoundRoute,
];

export default function App() {
  const { user } = useAuth();
  const location = useLocation();
  const { t } = useTranslation('common');
  const loading = <div className="flex min-h-[60vh] items-center justify-center text-gray-500">{t('loading')}</div>;
  // La landing también se puede abrir desde el panel con la sesión activa,
  // sin la barra ni los menús de la aplicación.
  const isLandingPreview = location.pathname === '/landing';
  const showAppChrome = !!user && !isLandingPreview;

  return (
    <ShellProvider>
      <Suspense fallback={loading}>
        {!isLandingPreview && <ShellLayer />}
        <div className="x-shell-app min-h-screen bg-slate-50 text-slate-800 dark:bg-[#0b1120] dark:text-slate-100 antialiased transition-colors duration-300">
          {showAppChrome && <Navbar />}
          <main
            key={location.pathname}
            className={`x-shell-main ${showAppChrome ? 'mx-auto max-w-7xl px-4 py-6 pb-24 sm:pb-6' : ''}`}
          >
            <AppErrorBoundary>
              <Suspense fallback={loading}>
                <Routes>
                  {allRoutes}
                </Routes>
              </Suspense>
            </AppErrorBoundary>
          </main>
          {showAppChrome && <BottomNav />}
          {showAppChrome && (user.role === 'gerente' || user.role === 'proveedor_admin') && <AiFloatingWidget />}
          <CookieConsent />
          <FeedbackHost />
        </div>
      </Suspense>
    </ShellProvider>
  );
}
