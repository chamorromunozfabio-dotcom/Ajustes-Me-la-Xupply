import { Link } from 'react-router-dom';
import { CalendarDays, ChevronRight, Navigation, Package, Store } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Order } from '../../../shared/types';
import { useAuth } from '../../../shared/context/AuthContext';
import { formatMoney, formatDate } from '../../../shared/utils/constants';
import { orderStatusBadgeClass, orderStatusLabel } from '../presentation';
import '../Orders.css';

export default function OrderCard({ order, isSupplier }: { order: Order; isSupplier: boolean }) {
  const { t, i18n } = useTranslation('orders');
  const { user } = useAuth();
  const statusClass = orderStatusBadgeClass(order.status);
  const PartyIcon = isSupplier ? Store : Package;

  return (
    <Link to={`${user?.role === 'gerente' ? '/mercado/pedidos' : '/pedidos'}/${order.id}`} className="ord-card x-card--hover">
      <span className="ord-card__icon" aria-hidden="true">
        <PartyIcon />
      </span>

      <span className="ord-card__main">
        <span className="ord-card__code">{order.order_code}</span>
        <span className="ord-card__party">{isSupplier ? order.restaurant_name : order.supplier_name}</span>
      </span>

      <span className="ord-card__side">
        <span className={`x-badge ${statusClass}`}>{orderStatusLabel(order.status, t)}</span>
        <span className="ord-card__total">{formatMoney(order.total, i18n.language)}</span>
      </span>

      <ChevronRight className="ord-card__chevron" aria-hidden="true" />

      <span className="ord-card__footer">
        <span className="ord-card__detail">
          <CalendarDays aria-hidden="true" />
          {formatDate(order.created_at)}
          {order.items?.length ? ` · ${t('items_count', { count: order.items.length, defaultValue: `${order.items.length} producto(s)` })}` : ''}
        </span>
        {['despachado', 'en_camino'].includes(order.status) && (
          <span className="ord-card__route">
            <span className="ord-card__route-dot" aria-hidden="true" />
            <Navigation aria-hidden="true" className="w-3 h-3" />
            {t('in_route', { defaultValue: 'En ruta GPS' })}
          </span>
        )}
      </span>
    </Link>
  );
}
