import { useTranslation } from 'react-i18next';
import Modal from '../../../../shared/ui/Modal';
import type { RadarInteractions } from '../hooks';

type Props = Pick<RadarInteractions, 'shareModal' | 'setShareModal' | 'shareForm' | 'setShareForm' | 'suppliers' | 'busy' | 'createShare'>;

export function ShareModal({ ...props }: Props) {
  const { t } = useTranslation('radar');
  const { shareModal, setShareModal, shareForm, setShareForm, suppliers, busy, createShare } = props;
  return (
    <>
      {/* Modal: activar Radar con un proveedor */}
      {shareModal && (
        <Modal title={t('share_modal.title')} onClose={() => setShareModal(false)}>
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">{t('share_modal.supplier')}</label>
              <select
                value={shareForm.supplier_id}
                onChange={(e) => setShareForm({ ...shareForm, supplier_id: e.target.value })}
                className="x-select w-full"
              >
                <option value="">{t('share_modal.choose_supplier')}</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} {s.category ? `· ${s.category}` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">{t('share_modal.scope')}</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'todo', label: t('share_modal.scope_all'), desc: t('share_modal.scope_all_desc') },
                  { id: 'categoria', label: t('share_modal.scope_category'), desc: t('share_modal.scope_category_desc') },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setShareForm({ ...shareForm, scope: opt.id })}
                    className={`rounded-xl border p-2.5 text-left transition ${
                      shareForm.scope === opt.id
                        ? 'border-brand bg-brand/5 ring-2 ring-brand/20'
                        : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700'
                    }`}
                  >
                    <p className="text-xs font-bold text-slate-800">{opt.label}</p>
                    <p className="text-[10px] text-slate-500">{opt.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {shareForm.scope === 'categoria' && (
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">{t('share_modal.category')}</label>
                <input
                  value={shareForm.category}
                  onChange={(e) => setShareForm({ ...shareForm, category: e.target.value })}
                  placeholder={t('share_modal.category_placeholder')}
                  className="w-full rounded-xl border px-3 py-2 text-sm"
                />
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">{t('share_modal.alert_on')}</label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  {
                    id: 'critical',
                    label: t('share_modal.alert_critical'),
                    desc: t('share_modal.alert_critical_desc'),
                  },
                  {
                    id: 'low',
                    label: t('share_modal.alert_low'),
                    desc: t('share_modal.alert_low_desc'),
                  },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setShareForm({ ...shareForm, alert_on: opt.id })}
                    className={`rounded-xl border p-2.5 text-left transition ${
                      shareForm.alert_on === opt.id
                        ? 'border-brand bg-brand/5 ring-2 ring-brand/20'
                        : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700'
                    }`}
                  >
                    <p className="text-xs font-bold text-slate-800">{opt.label}</p>
                    <p className="text-[10px] text-slate-500">{opt.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-[11px] text-amber-900">
              {t('share_modal.privacy')}
            </div>

            <div className="x-form-actions">
              <button
                onClick={createShare}
                disabled={busy || !shareForm.supplier_id || (shareForm.scope === 'categoria' && !shareForm.category)}
                className="w-full rounded-xl bg-brand py-2.5 text-sm font-bold text-white hover:bg-brand-dark disabled:opacity-50 shadow transition active:scale-95"
              >
                {t('share_modal.submit')}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
