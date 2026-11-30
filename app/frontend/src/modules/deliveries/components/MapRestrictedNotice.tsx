import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPinned } from 'lucide-react';

export default function MapRestrictedNotice() {
  const { t } = useTranslation('deliveries');
  return (
    <div className="dlv-restricted">
      <div className="dlv-restricted__icon">
        <MapPinned aria-hidden="true" />
      </div>
      <h2 className="dlv-restricted__title">{t('restricted.title')}</h2>
      <p className="dlv-restricted__text">{t('restricted.text')}</p>
      <div className="dlv-restricted__card">
        <p className="dlv-restricted__card-title">{t('restricted.card_title')}</p>
        <ul className="dlv-restricted__list">
          <li>{t('restricted.step1_before')}<b>{t('restricted.orders_section')}</b>{t('restricted.step1_after')}</li>
          <li>{t('restricted.step2_before')}<b>{t('restricted.step2_emphasis')}</b>{t('restricted.step2_after')}</li>
          <li>{t('restricted.step3_before')}<b>{t('restricted.security_key')}</b>{t('restricted.step3_after')}</li>
        </ul>
      </div>
      <div className="dlv-restricted__cta">
        <Link to="/mercado/pedidos" className="x-btn x-btn--primary">
          {t('restricted.cta')}
          <ArrowRight aria-hidden="true" className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
