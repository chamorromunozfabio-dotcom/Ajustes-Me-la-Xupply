import { useTranslation } from 'react-i18next';
import { Plus, Truck } from 'lucide-react';
import { Vehicle } from '../../../shared/types';
import { VehicleGlyph } from '../../../shared/ui/VehicleBadge';

export default function FleetPanel({
  vehicles,
  onNewVehicle,
  onAssignVehicle,
}: {
  vehicles: Vehicle[];
  onNewVehicle: () => void;
  onAssignVehicle: (vehicle: Vehicle) => void;
}) {
  const { t } = useTranslation('deliveries');
  return (
    <section className="dlv-fleet">
      <div className="dlv-fleet__head">
        <div>
          <h3 className="dlv-fleet__title">
            <Truck aria-hidden="true" />
            {t('fleet.title', { count: vehicles.length })}
          </h3>
          <p className="dlv-fleet__subtitle">{t('fleet.subtitle')}</p>
        </div>
        <button type="button" onClick={onNewVehicle} className="x-btn x-btn--primary x-btn--sm">
          <Plus aria-hidden="true" className="w-3.5 h-3.5" />
          {t('fleet.new_vehicle')}
        </button>
      </div>

      {vehicles.length === 0 ? (
        <div className="dlv-fleet__empty">{t('fleet.empty')}</div>
      ) : (
        <div className="dlv-fleet__grid">
          {vehicles.map((v) => (
            <article key={v.id} className="dlv-vehicle">
              <div className="dlv-vehicle__head">
                <div className="dlv-vehicle__id">
                  <span className="dlv-vehicle__icon">
                    <VehicleGlyph type={v.type} />
                  </span>
                  <div className="min-w-0">
                    <p className="dlv-vehicle__name">{v.name}</p>
                    <span className="dlv-vehicle__plate">{v.plate || t('common.no_plate')}</span>
                  </div>
                </div>
                <span className="dlv-vehicle__type">{t(`vehicle.types.${v.type}`, { defaultValue: v.type })}</span>
              </div>

              <div className="dlv-vehicle__foot">
                <span className="dlv-vehicle__driver">
                  {t('common.driver_label')} <b>{v.driver_name || t('common.unassigned')}</b>
                </span>
                <button type="button" onClick={() => onAssignVehicle(v)} className="dlv-vehicle__assign">
                  {t('fleet.assign_user')}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
