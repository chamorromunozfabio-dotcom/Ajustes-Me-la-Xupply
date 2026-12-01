import { lazy } from 'react';
import { Route } from 'react-router-dom';
import { RolesAllowed } from '../../../shared/routing/guards';
import SupplierLayout from '../../../shared/ui/SupplierLayout';
const TeamManagement = lazy(() => import('./pages/TeamManagement'));

export const teamRoutes: React.ReactElement[] = [
  <Route key="team" path="/equipo" element={<SupplierLayout><RolesAllowed roles={['gerente', 'proveedor_admin']}><TeamManagement /></RolesAllowed></SupplierLayout>} />,
];
