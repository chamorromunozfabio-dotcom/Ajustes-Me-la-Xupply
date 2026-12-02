import { useTranslation } from 'react-i18next';
import { CheckCircle2, KeyRound, MapPin, Play, UserRoundPlus } from 'lucide-react';
import { Delivery } from '../../../shared/types';

export default function DeliveryActions({
  selected,
  isDriver,
  canManage,
  onStatusChange,
  onConfirm,
  onAssign,
}: {
  selected: Delivery;
  isDriver: boolean;
  canManage: boolean;
  onStatusChange: (id: number, status: string) => void;
  onConfirm?: () => void;
  onAssign: () => void;
}) {
  const { t } = useTranslation('deliveries');
  return (
    <div className="dlv-actions">
      {isDriver && (
        <>
          {selected.confirmation_code && (
            <div className="dlv-actions__key">
              <span className="dlv-actions__key-label">
                <KeyRound aria-hidden="true" /> {t('actions.security_key')}
              </span>
              <div className="dlv-actions__code">{selected.confirmation_code}</div>
              <p className="dlv-actions__hint">{t('actions.key_hint')}</p>
            </div>
          )}

          {selected.status === 'asignado' && (
            <button
              type="button"
              onClick={() => onStatusChange(selected.id, 'recibido')}
              className="dlv-actions__btn dlv-actions__btn--start"
            >
              <Play aria-hidden="true" /> {t('actions.mark_received', { defaultValue: 'Marcar recibido' })}
            </button>
          )}
          {selected.status === 'recibido' && (
            <button
              type="button"
              onClick={() => onStatusChange(selected.id, 'en_camino')}
              className="dlv-actions__btn dlv-actions__btn--start"
            >
              <Play aria-hidden="true" /> {t('actions.start_trip')}
            </button>
          )}
          {selected.status === 'en_camino' && (
            <button
              type="button"
              onClick={() => onStatusChange(selected.id, 'llegando')}
              className="dlv-actions__btn dlv-actions__btn--start"
            >
              <MapPin aria-hidden="true" /> {t('actions.arriving')}
            </button>
          )}
        </>
      )}

      {onConfirm && (selected.status === 'en_camino' || selected.status === 'llegando') && (
        <button type="button" onClick={onConfirm} className="dlv-actions__btn dlv-actions__btn--done">
          <CheckCircle2 aria-hidden="true" /> {t('actions.confirm_with_code')}
        </button>
      )}

      {canManage && (
        <button type="button" onClick={onAssign} className="dlv-actions__btn dlv-actions__btn--assign">
          <UserRoundPlus aria-hidden="true" /> {t('actions.assign_driver')}
        </button>
      )}
    </div>
  );
}
