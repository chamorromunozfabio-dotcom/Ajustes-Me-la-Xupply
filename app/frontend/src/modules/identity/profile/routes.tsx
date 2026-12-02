import { lazy } from 'react';
import { Route } from 'react-router-dom';
import { RequireAuth } from '../../../shared/routing/guards';
import { RestaurantAjustesRoute, SupplierAjustesRoute } from '../../operations/restaurant/routes';
import RestaurantLayout from '../../../shared/ui/RestaurantLayout';
import SupplierLayout from '../../../shared/ui/SupplierLayout';
import DriverLayout from '../../../shared/ui/DriverLayout';
import AdminLayout from '../../admin/components/AdminLayout';
import { useAuth } from '../../../shared/context/AuthContext';
import { hasAdminAccess } from '../../../shared/utils/permissions';
const MyProfile = lazy(() => import('./pages/MyProfile'));
const AjustesPage = lazy(() => import('../../../shared/ui/AjustesPage'));

function AjustesRoute() {
  const { user } = useAuth();
  if (user?.role === 'domiciliario') return <DriverLayout><AjustesPage /></DriverLayout>;
  return <RestaurantAjustesRoute><SupplierAjustesRoute><AjustesPage /></SupplierAjustesRoute></RestaurantAjustesRoute>;
}

/** Mi perfil se mantiene dentro del shell de cada rol para conservar su navegación. */
function ProfileRoute() {
  const { user } = useAuth();
  if (!user) return null;
  if (user.role === 'domiciliario') return <DriverLayout><MyProfile /></DriverLayout>;
  if (user.role === 'gerente') return <RestaurantLayout><MyProfile /></RestaurantLayout>;
  if (user.role === 'proveedor_admin') return <SupplierLayout><MyProfile /></SupplierLayout>;
  if (hasAdminAccess(user)) return <AdminLayout><MyProfile /></AdminLayout>;
  return <MyProfile />;
}

export const profileRoutes: React.ReactElement[] = [
  <Route key="profile" path="/mi-perfil" element={<RequireAuth><ProfileRoute /></RequireAuth>} />,
  <Route key="ajustes" path="/ajustes" element={<RequireAuth><AjustesRoute /></RequireAuth>} />,
];
