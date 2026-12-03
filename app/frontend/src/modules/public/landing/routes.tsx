import { lazy } from 'react';
import { Route } from 'react-router-dom';
const Landing = lazy(() => import('./pages/Landing'));

export const LandingPage = Landing;
export const landingRoutes: React.ReactElement[] = [
  // Vista pública de la landing también para cuentas autenticadas.
  <Route key="landing-preview" path="/landing" element={<LandingPage />} />,
];
