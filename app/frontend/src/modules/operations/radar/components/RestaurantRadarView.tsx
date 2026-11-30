import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../../../shared/context/AuthContext';
import type { RadarOffer } from '../../../../shared/types';
import { RadarIcon } from './RadarIcon';
import { LEVEL_BADGE, OFFER_BADGE, money, timeLeft } from '../radarHelpers';
import { ShareModal } from './ShareModal';
import type { RadarInteractions } from '../hooks';

type Props = Pick<RadarInteractions, 'alerts' | 'offers' | 'shares' | 'loading' | 'canManage' | 'busy' | 'respondOffer' | 'closeAlert' | 'toggleShare' | 'shareModal' | 'setShareModal' | 'shareForm' | 'setShareForm' | 'suppliers' | 'createShare'>;

export function RestaurantRadarView({ ...props }: Props) {
  const { t, i18n } = useTranslation('radar');
  const { user } = useAuth();
  const locale = i18n.language === 'en' ? 'en-US' : 'es-CO';
  const { alerts, offers, shares, loading, canManage, busy, respondOffer, closeAlert, toggleShare, shareModal, setShareModal, shareForm, setShareForm, suppliers, createShare } = props;
  const incoming = offers.filter((o) => o.status === 'pendiente');
  const history = offers.filter((o) => o.status !== 'pendiente');

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-gradient-to-r from-sky-700 via-sky-600 to-indigo-600 p-5 text-white shadow-lg">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-2xl bg-white/15 border border-white/20 flex items-center justify-center">
            <RadarIcon className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-black tracking-tight">{t('title')}</h2>
            <p className="text-sky-100 text-xs sm:text-sm">{t('subtitle')}</p>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-white/15 border border-white/20 px-3 py-1 text-[11px] font-bold">
            {t('privacy_tag')}
          </span>
          <Link
            to="/gestion/inventario"
            className="rounded-full bg-white px-3 py-1 text-[11px] font-black text-sky-700 hover:bg-sky-50 transition"
          >
            {t('view_inventory')}
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="py-10 text-center text-sm text-slate-500">{t('loading')}</div>
      ) : (
        <>
          {/* Ofertas entrantes */}
          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800">{t('incoming.title')}</h3>
              <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-black text-blue-700">
                {t('incoming.pending', { count: incoming.length })}
              </span>
            </div>

            {incoming.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-xs text-slate-400">
                {t('incoming.empty')}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {incoming.map((o) => {
                  const total = Number(o.offered_qty) * Number(o.offered_price);
                  return (
                    <div
                      key={o.id}
                      className="rounded-xl border border-blue-200 bg-blue-50/40 p-4 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-black text-slate-900 text-sm">{o.product_name}</p>
                          <p className="text-[11px] text-slate-500">
                            {t('incoming.from')} <b className="text-slate-700">{o.supplier_name}</b>
                            {o.category ? ` · ${o.category}` : ''}
                          </p>
                        </div>
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-black text-amber-700">
                          {t('incoming.eta', { hours: o.eta_hours })}
                        </span>
                      </div>

                      <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 space-y-1 text-xs">
                        <div className="flex justify-between">
                          <span className="text-slate-500">{t('incoming.quantity')}</span>
                          <b className="text-slate-800">
                            {Number(o.offered_qty)} {o.unit ?? t('unit')}
                          </b>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">{t('incoming.unit_price')}</span>
                          <b className="text-slate-800">{money(o.offered_price, locale)}</b>
                        </div>
                        <div className="flex justify-between border-t border-slate-100 pt-1">
                          <span className="font-bold text-slate-700">{t('incoming.total')}</span>
                          <b className="text-brand">{money(total, locale)}</b>
                        </div>
                      </div>

                      {o.notes && <p className="text-[11px] italic text-slate-500">"{o.notes}"</p>}

                      <p className="text-[10px] text-slate-400">
                        {t('incoming.valid_until')} {timeLeft(o.valid_until, t)}
                      </p>

                      {canManage ? (
                        <div className="flex gap-2">
                          <button
                            onClick={() => respondOffer(o, true)}
                            disabled={busy}
                            className="flex-1 rounded-xl bg-emerald-600 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50 transition active:scale-95 shadow"
                          >
                            {t('incoming.accept')}
                          </button>
                          <button
                            onClick={() => respondOffer(o, false)}
                            disabled={busy}
                            className="rounded-xl border border-rose-300 bg-white px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 disabled:opacity-50 transition"
                          >
                            {t('incoming.reject')}
                          </button>
                        </div>
                      ) : (
                        <p className="text-[10px] text-slate-400">{t('incoming.only_managers')}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Configuración del Radar (gerente/admin) */}
          {canManage && (
            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-800">{t('shares.title')}</h3>
                  <p className="text-[11px] text-slate-500">{t('shares.subtitle')}</p>
                </div>
                <button
                  onClick={() => setShareModal(true)}
                  className="rounded-xl bg-brand px-3.5 py-2 text-xs font-bold text-white shadow hover:bg-brand-dark transition active:scale-95"
                >
                  {t('shares.activate')}
                </button>
              </div>

              {shares.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-400">
                  {t('shares.empty')}
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {shares.map((s) => (
                    <div key={s.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900">{s.supplier_name}</p>
                        <p className="text-[11px] text-slate-500">
                          {t('shares.scope')}: {s.scope === 'todo'
                            ? t('shares.scope_all')
                            : `${s.scope}: ${s.category ?? ''}`} ·
                          {t('shares.alert_level')}: <b>{t(`level.${s.alert_on}`, { defaultValue: s.alert_on })}</b>
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-black ${
                            s.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {s.is_active ? t('shares.active') : t('shares.paused')}
                        </span>
                        <button
                          onClick={() => toggleShare(s)}
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-50 transition"
                        >
                          {s.is_active ? t('shares.pause') : t('shares.resume')}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Historial / señal emitida */}
          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800">{t('history.title')}</h3>
            </div>
            {history.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-400">
                {t('history.empty')}
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {history.map((o) => (
                  <div key={o.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-800">
                        {o.product_name}{' '}
                        <span className="font-normal text-slate-500">· {o.supplier_name}</span>
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {Number(o.offered_qty)} {o.unit ?? t('unit')} × {money(o.offered_price, locale)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className={`rounded-full px-2.5 py-1 text-[11px] font-black ${OFFER_BADGE[o.status]}`}>
                        {t(`offer_status.${o.status}`, { defaultValue: o.status })}
                      </span>
                      {o.order_id && (
                        <Link
                          to={`${user?.role === 'gerente' ? '/mercado/pedidos' : '/pedidos'}/${o.order_id}`}
                          className="rounded-lg bg-blue-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-blue-700"
                        >
                          {t('history.view_order')}
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Alertas emitidas (semáforo del restaurante) */}
          {alerts.length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-800">{t('alerts.title')}</h3>
                <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-black text-rose-700">
                  {t('alerts.open', { count: alerts.length })}
                </span>
              </div>
              <div className="divide-y divide-slate-100">
                {alerts.map((a) => {
                  const badge = LEVEL_BADGE[a.level] ?? LEVEL_BADGE.low;
                  return (
                    <div key={a.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-slate-900">{a.item_name}</p>
                        <p className="text-[11px] text-slate-500">
                          {a.supplier_name ? `→ ${a.supplier_name}` : ''} · {timeLeft(a.expires_at, t)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-black ${badge.color}`}>
                          {t(`level.${badge.key}`)}
                        </span>
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600">
                          {t(`alert_status.${a.status}`, { defaultValue: a.status })}
                        </span>
                        <button
                          onClick={() => closeAlert(a)}
                          className="rounded-lg border border-slate-300 px-2 py-1 text-[11px] font-bold text-slate-500 hover:bg-slate-50"
                        >
                          {t('alerts.close')}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </>
      )}
      <ShareModal {...props} />
    </div>
  );
}
