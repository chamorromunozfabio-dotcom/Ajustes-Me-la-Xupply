import { useTranslation } from 'react-i18next';
import Modal from '../../../../shared/ui/Modal';
import { money } from '../radarHelpers';
import type { RadarInteractions } from '../hooks';

type Props = Pick<RadarInteractions, 'offerAlert' | 'setOfferAlert' | 'offerForm' | 'setOfferForm' | 'busy' | 'sendOffer'>;

export function OfferModal({ ...props }: Props) {
  const { t, i18n } = useTranslation('radar');
  const locale = i18n.language === 'en' ? 'en-US' : 'es-CO';
  const { offerAlert, setOfferAlert, offerForm, setOfferForm, busy, sendOffer } = props;
  return (
    <>
        {/* Modal de oferta */}
        {offerAlert && (
          <Modal title={t('offer_modal.title', { item: offerAlert.item_name })} onClose={() => setOfferAlert(null)}>
            <div className="space-y-3">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
                {t('offer_modal.needs', {
                  restaurant: offerAlert.restaurant_name,
                  qty: Number(offerAlert.suggested_qty),
                  unit: offerAlert.unit ?? t('unit'),
                  level: t(`level.${offerAlert.level === 'critical' ? 'critical' : 'low'}`),
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">{t('offer_modal.quantity')}</label>
                  <input
                    type="number"
                    min="1"
                    value={offerForm.offered_qty}
                    onChange={(e) => setOfferForm({ ...offerForm, offered_qty: e.target.value })}
                    className="w-full rounded-xl border px-3 py-2 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">{t('offer_modal.price')}</label>
                  <input
                    type="number"
                    min="0"
                    value={offerForm.offered_price}
                    onChange={(e) => setOfferForm({ ...offerForm, offered_price: e.target.value })}
                    placeholder={t('offer_modal.price_placeholder')}
                    className="w-full rounded-xl border px-3 py-2 text-sm"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">{t('offer_modal.eta')}</label>
                <select
                  value={offerForm.eta_hours}
                  onChange={(e) => setOfferForm({ ...offerForm, eta_hours: e.target.value })}
                  className="x-select w-full"
                >
                  <option value="6">{t('offer_modal.eta_options.6')}</option>
                  <option value="12">{t('offer_modal.eta_options.12')}</option>
                  <option value="24">{t('offer_modal.eta_options.24')}</option>
                  <option value="48">{t('offer_modal.eta_options.48')}</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">{t('offer_modal.notes')}</label>
                <textarea
                  value={offerForm.notes}
                  onChange={(e) => setOfferForm({ ...offerForm, notes: e.target.value })}
                  rows={2}
                  placeholder={t('offer_modal.notes_placeholder')}
                  className="w-full rounded-xl border px-3 py-2 text-sm"
                />
              </div>

              {offerForm.offered_qty && offerForm.offered_price && (
                <div className="rounded-xl bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-600 flex justify-between">
                  <span>{t('offer_modal.total')}</span>
                  <b className="text-slate-900">
                    {money(Number(offerForm.offered_qty) * Number(offerForm.offered_price), locale)}
                  </b>
                </div>
              )}

              <div className="x-form-actions">
                <button
                  onClick={sendOffer}
                  disabled={busy || !offerForm.offered_qty || !offerForm.offered_price}
                  className="w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50 shadow transition active:scale-95"
                >
                  {t('offer_modal.submit')}
                </button>
              </div>
            </div>
          </Modal>
        )}
    </>
  );
}
