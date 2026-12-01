import { lazy } from 'react';
import { Route } from 'react-router-dom';
import { RequireAuth } from '../../../shared/routing/guards';
import { RestaurantAjustesRoute, SupplierAjustesRoute } from '../../operations/restaurant/routes';
import DriverLayout from '../../../shared/ui/DriverLayout';
import { useAuth } from '../../../shared/context/AuthContext';
const MyProfile = lazy(() => import('./pages/MyProfile'));
const AjustesPage = lazy(() => import('../../../shared/ui/AjustesPage'));

function AjustesRoute() {
  const { user } = useAuth();
  if (user?.role === 'domiciliario') return <DriverLayout><AjustesPage /></DriverLayout>;
  return <RestaurantAjustesRoute><SupplierAjustesRoute><AjustesPage /></SupplierAjustesRoute></RestaurantAjustesRoute>;
}

export const profileRoutes: React.ReactElement[] = [
  <Route key="profile" path="/mi-perfil" element={<RequireAuth><MyProfile /></RequireAuth>} />,
  <Route key="ajustes" path="/ajustes" element={<RequireAuth><AjustesRoute /></RequireAuth>} />,
];
