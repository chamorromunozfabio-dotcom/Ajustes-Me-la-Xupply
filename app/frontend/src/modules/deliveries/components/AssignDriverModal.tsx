import { useTranslation } from 'react-i18next';
import { UserRoundPlus } from 'lucide-react';
import { Vehicle } from '../../../shared/types';
import Modal from '../../../shared/ui/Modal';
import { DriverOption } from '../types';

export default function AssignDriverModal({
  orderCode,
  drivers,
  vehicles,
  selectedDriverId,
  selectedVehicleId,
  assignmentLoadError,
  onDriverChange,
  onVehicleChange,
  onAssign,
  onClose,
}: {
  orderCode: string;
  drivers: DriverOption[];
  vehicles: Vehicle[];
  selectedDriverId: string;
  selectedVehicleId: string;
  assignmentLoadError: string;
  onDriverChange: (driverId: string) => void;
  onVehicleChange: (vehicleId: string) => void;
  onAssign: () => void;
  onClose: () => void;
}) {
  const { t } = useTranslation('deliveries');
  return (
    <Modal title={t('assign.title', { code: orderCode })} onClose={onClose}>
      <div className="dlv-modal">
        <div>
          <label className="x-label" htmlFor="assign-driver">{t('assign.select_driver')}</label>
          <select
            id="assign-driver"
            value={selectedDriverId}
            onChange={(e) => onDriverChange(e.target.value)}
            className="x-select"
          >
            <option value="">{t('assign.choose_driver')}</option>
            {drivers.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.username}) {d.phone ? `· ${t('assign.phone', { phone: d.phone })}` : ''}
              </option>
            ))}
          </select>
          {drivers.length === 0 && (
            <p className="dlv-modal__notice">{t('assign.no_active_drivers')}</p>
          )}
        </div>

        <div>
          <label className="x-label" htmlFor="assign-vehicle">{t('assign.vehicle_label')}</label>
          <select
            id="assign-vehicle"
            value={selectedVehicleId}
            onChange={(e) => onVehicleChange(e.target.value)}
            disabled={!selectedDriverId}
            className="x-select"
          >
            <option value="">{t('assign.choose_vehicle')}</option>
            {vehicles.map((vehicle) => (
              <option key={vehicle.id} value={vehicle.id}>
                {vehicle.name} · {vehicle.plate} ({t(`vehicle.types.${vehicle.type}`, { defaultValue: vehicle.type })})
                {vehicle.driver_name
                  ? ` · ${t('common.driver_value', { name: vehicle.driver_name })}`
                  : ` · ${t('common.no_driver_assigned')}`}
              </option>
            ))}
          </select>
          {assignmentLoadError ? (
            <p className="dlv-modal__error">{assignmentLoadError}</p>
          ) : vehicles.length === 0 ? (
            <p className="dlv-modal__notice">{t('assign.no_active_vehicles')}</p>
          ) : null}
        </div>

        <div className="x-form-actions">
          <button
            type="button"
            onClick={onAssign}
            disabled={!selectedDriverId || !selectedVehicleId || Boolean(assignmentLoadError)}
            className="x-btn x-btn--primary x-btn--block"
          >
            <UserRoundPlus aria-hidden="true" className="w-3.5 h-3.5" />
            {t('assign.submit')}
          </button>
        </div>
      </div>
    </Modal>
  );
}
