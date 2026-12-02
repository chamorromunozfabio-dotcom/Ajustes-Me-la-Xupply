import { useTranslation } from 'react-i18next';
import { Truck } from 'lucide-react';
import { Vehicle } from '../../../shared/types';
import Modal from '../../../shared/ui/Modal';
import { VehicleGlyph, vehicleLabel } from '../../../shared/ui/VehicleBadge';
import { DriverOption } from '../types';
import { roleDisplayName } from '../../../shared/lib/dbLabels';

export default function AssignVehicleModal({
  vehicle,
  drivers,
  driverId,
  onDriverChange,
  onConfirm,
  onClose,
}: {
  vehicle: Vehicle;
  drivers: DriverOption[];
  driverId: string;
  onDriverChange: (driverId: string) => void;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const { t } = useTranslation('deliveries');
  return (
    <Modal title={t('assign.vehicle_title', { name: vehicle.name, plate: vehicle.plate })} onClose={onClose}>
      <div className="dlv-modal">
        <div className="dlv-modal__summary">
          <span className="dlv-modal__summary-icon">
            <VehicleGlyph type={vehicle.type} />
          </span>
          <div className="min-w-0">
            <p className="dlv-modal__summary-name">{vehicle.name}</p>
            <p className="dlv-modal__summary-meta">
              {t(`vehicle.types.${vehicle.type}`, { defaultValue: vehicleLabel(vehicle.type) })} · {t('common.plate_label')} <b>{vehicle.plate}</b>
            </p>
          </div>
        </div>

        <div>
          <label className="x-label" htmlFor="assign-vehicle-driver">{t('assign.select_user')}</label>
          <select
            id="assign-vehicle-driver"
            value={driverId}
            onChange={(e) => onDriverChange(e.target.value)}
            className="x-select"
          >
            <option value="">-- {t('common.no_driver_assigned')} --</option>
            {drivers.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.username}) · {roleDisplayName(d.role_label || d.role_name) || t('common.user')}
              </option>
            ))}
          </select>
        </div>

        <div className="x-form-actions">
          <button type="button" onClick={onConfirm} className="x-btn x-btn--primary x-btn--block">
            <Truck aria-hidden="true" className="w-3.5 h-3.5" />
            {t('assign.confirm_vehicle')}
          </button>
        </div>
      </div>
    </Modal>
  );
}
