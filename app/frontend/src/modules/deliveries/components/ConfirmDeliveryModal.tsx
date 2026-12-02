import { useTranslation } from 'react-i18next';
import { CheckCircle2 } from 'lucide-react';
import Modal from '../../../shared/ui/Modal';

export default function ConfirmDeliveryModal({
  orderCode,
  code,
  onCodeChange,
  onConfirm,
  onClose,
}: {
  orderCode: string;
  code: string;
  onCodeChange: (value: string) => void;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const { t } = useTranslation('deliveries');
  return (
    <Modal title={t('confirm.title', { code: orderCode })} onClose={onClose}>
      <div className="dlv-modal">
        <p className="dlv-modal__hint">
          {t('confirm.hint_before')}<b>{t('confirm.hint_emphasis')}</b>{t('confirm.hint_after')}
        </p>
        <div>
          <label className="x-label" htmlFor="confirm-delivery-code">{t('confirm.code_label')}</label>
          <input
            id="confirm-delivery-code"
            type="text"
            inputMode="numeric"
            maxLength={4}
            value={code}
            onChange={(e) => onCodeChange(e.target.value.replace(/\D/g, '').slice(0, 4))}
            placeholder={t('confirm.code_placeholder')}
            className="x-input dlv-modal__code"
            required
          />
        </div>
        <div className="x-form-actions">
          <button
            type="button"
            onClick={onConfirm}
            disabled={code.length < 4}
            className="dlv-actions__btn dlv-actions__btn--done"
          >
            <CheckCircle2 aria-hidden="true" /> {t('confirm.submit')}
          </button>
        </div>
      </div>
    </Modal>
  );
}
