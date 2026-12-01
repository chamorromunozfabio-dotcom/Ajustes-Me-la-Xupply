import { lazy } from 'react';
import { Navigate, Route } from 'react-router-dom';
import { RolesAllowed } from '../../shared/routing/guards';
import SupplierLayout from '../../shared/ui/SupplierLayout';
import DriverLayout from '../../shared/ui/DriverLayout';
const Deliveries = lazy(() => import('./pages/Deliveries'));
const DriverAssignedOrder = lazy(() => import('./pages/DriverAssignedOrder'));

export const deliveriesRoutes: React.ReactElement[] = [
  <Route key="deliveries" path="/logistica" element={<SupplierLayout><RolesAllowed roles={['admin', 'gerente', 'proveedor_admin']}><Deliveries /></RolesAllowed></SupplierLayout>} />,
  <Route key="driver" path="/repartidor" element={<RolesAllowed roles={['domiciliario', 'admin']}><DriverLayout><DriverAssignedOrder /></DriverLayout></RolesAllowed>} />,
  <Route key="driver-route" path="/repartidor/ruta" element={<RolesAllowed roles={['domiciliario', 'admin']}><DriverLayout><Deliveries focusMode /></DriverLayout></RolesAllowed>} />,
  <Route key="driver-orders-redirect" path="/pedidos" element={<RolesAllowed roles={['domiciliario']}><Navigate to="/repartidor" replace /></RolesAllowed>} />,
  <Route key="driver-order-detail-redirect" path="/pedidos/:id" element={<RolesAllowed roles={['domiciliario']}><Navigate to="/repartidor" replace /></RolesAllowed>} />,
];
