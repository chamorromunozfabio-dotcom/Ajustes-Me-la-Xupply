import { useTranslation } from 'react-i18next';
import { History } from 'lucide-react';
import { Delivery } from '../../../shared/types';
import { DELIVERY_STATUS, formatDate } from '../../../shared/utils/constants';

export default function DeliveryHistory({
  deliveries,
  canShowCodes,
  onSelect,
}: {
  deliveries: Delivery[];
  canShowCodes: boolean;
  onSelect: (delivery: Delivery) => void;
}) {
  const { t } = useTranslation('deliveries');
  return (
    <section className="dlv-history">
      <h3 className="dlv-history__title">
        <History aria-hidden="true" />
        {t('history.title')}
      </h3>

      {deliveries.length === 0 ? (
        <div className="dlv-history__empty">{t('history.empty')}</div>
      ) : (
        deliveries.map((d) => {
          const st = DELIVERY_STATUS[d.status] ?? { label: d.status, color: 'bg-gray-100 text-gray-700' };
          const statusLabel = t(`status.${d.status}`, { defaultValue: st.label });
          return (
            <div
              key={d.id}
              onClick={() => onSelect(d)}
              role="button"
              tabIndex={0}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') onSelect(d);
              }}
              className="dlv-history__row"
            >
              <div className="dlv-history__main">
                <p className="dlv-history__code">
                  {d.delivery_code} <span>· {t('history.order', { code: d.order_code })}</span>
                </p>
                <p className="dlv-history__meta">
                  {d.restaurant_name} · {d.delivery_address}
                </p>
                <p className="dlv-history__detail">
                  {d.driver_name ? t('common.driver_value', { name: d.driver_name }) : t('common.no_driver')}
                  {d.vehicle_name ? ` · ${t('list.new_vehicle')}: ${d.vehicle_name} (${d.plate})` : ''}
                  {d.scheduled_time ? ` · ${t('history.scheduled', { date: formatDate(d.scheduled_time) })}` : ''}
                </p>
              </div>
              <div className="dlv-history__side">
                <span className={`dlv-history__badge ${st.color}`}>{statusLabel}</span>
                {d.confirmation_code && canShowCodes && (
                  <p className="dlv-history__secret">
                    {t('common.code_label')} <b>{d.confirmation_code}</b>
                  </p>
                )}
              </div>
            </div>
          );
        })
      )}
    </section>
  );
}
