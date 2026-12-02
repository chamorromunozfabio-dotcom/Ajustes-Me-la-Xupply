import { useTranslation } from 'react-i18next';
import { Save } from 'lucide-react';
import Modal from '../../../shared/ui/Modal';
import { VehicleGlyph } from '../../../shared/ui/VehicleBadge';
import { DriverOption, VehicleFormState } from '../types';
import { roleDisplayName } from '../../../shared/lib/dbLabels';

export default function NewVehicleModal({
  form,
  drivers,
  onChange,
  onDriverChange,
  onCreate,
  onClose,
}: {
  form: VehicleFormState;
  drivers: DriverOption[];
  onChange: (patch: Partial<VehicleFormState>) => void;
  onDriverChange: (driverId: string) => void;
  onCreate: () => void;
  onClose: () => void;
}) {
  const { t } = useTranslation('deliveries');
  const vehicleTypes = ['camion', 'moto', 'furgon', 'camioneta'] as const;
  return (
    <Modal title={t('vehicle.title')} onClose={onClose}>
      <div className="dlv-modal">
        <div>
          <span className="x-label">{t('vehicle.type_label')}</span>
          <div className="dlv-types">
            {vehicleTypes.map((id) => (
              <button
                type="button"
                key={id}
                onClick={() => onChange({ type: id })}
                className={`dlv-type ${form.type === id ? 'dlv-type--active' : ''}`}
              >
                <span className="dlv-type__head">
                  <VehicleGlyph type={id} />
                  <span>{t(`vehicle.types.${id}`)}</span>
                </span>
                <span className="dlv-type__desc">{t(`vehicle.descriptions.${id}`)}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="x-label" htmlFor="vehicle-name">{t('vehicle.name_label')}</label>
          <input
            id="vehicle-name"
            value={form.name}
            onChange={(e) => onChange({ name: e.target.value })}
            placeholder={t('vehicle.name_placeholder')}
            className="x-input"
            required
          />
        </div>

        <div>
          <label className="x-label" htmlFor="vehicle-plate">{t('vehicle.plate_label')}</label>
          <input
            id="vehicle-plate"
            value={form.plate}
            onChange={(e) => onChange({ plate: e.target.value.toUpperCase() })}
            placeholder={t('vehicle.plate_placeholder')}
            className="x-input"
            required
          />
        </div>

        <div>
          <label className="x-label" htmlFor="vehicle-driver">{t('vehicle.driver_label')}</label>
          <select
            id="vehicle-driver"
            value={form.driver_id}
            onChange={(e) => onDriverChange(e.target.value)}
            className="x-select"
          >
            <option value="">{t('vehicle.no_driver_option')}</option>
            {drivers.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} ({d.username}) · {roleDisplayName(d.role_label || d.role_name) || t('common.user')}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="x-label" htmlFor="vehicle-imei">{t('vehicle.imei_label')}</label>
          <input
            id="vehicle-imei"
            value={form.imei}
            onChange={(e) => onChange({ imei: e.target.value })}
            placeholder={t('vehicle.imei_placeholder')}
            className="x-input"
          />
        </div>

        <div className="x-form-actions">
          <button
            type="button"
            onClick={onCreate}
            disabled={!form.name.trim() || !form.plate.trim()}
            className="x-btn x-btn--primary x-btn--block"
          >
            <Save aria-hidden="true" className="w-3.5 h-3.5" />
            {t('vehicle.submit')}
          </button>
        </div>
      </div>
    </Modal>
  );
}
