import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNotifications } from '../../../../shared/context/NotificationContext';
import { api } from '../../../../shared/api/client';
import { toast } from '../../../../shared/utils/feedback';
import { getActivePlan, setActivePlan, PlanTier } from '../utils/planAccess';
import { IconCheck, IconClose, IconStar } from '../../../../shared/ui/Icons';

const TIERS: PlanTier[] = ['basico', 'medio', 'premium'];

const FEATURE_KEYS = [
  'catalog',
  'history',
  'delivery',
  'ai',
  'recipes',
  'reorder',
  'suppliers',
  'team',
  'predictions',
  'analytics',
] as const;
type FeatureKey = (typeof FEATURE_KEYS)[number];

const INCLUDED: Record<PlanTier, Record<FeatureKey, boolean>> = {
  basico: {
    catalog: true, history: true, delivery: true, ai: true, recipes: false,
    reorder: false, suppliers: false, team: false, predictions: false, analytics: false,
  },
  medio: {
    catalog: true, history: true, delivery: true, ai: true, recipes: true,
    reorder: true, suppliers: true, team: true, predictions: false, analytics: false,
  },
  premium: {
    catalog: true, history: true, delivery: true, ai: true, recipes: true,
    reorder: true, suppliers: true, team: true, predictions: true, analytics: true,
  },
};

const MATRIX_ROWS = [
  'orders',
  'delivery',
  'team',
  'suppliers',
  'recipes',
  'reorder',
  'ai',
  'predictions',
] as const;

const CARD_STYLES: Record<PlanTier, { badgeColor: string; accentColor: string; buttonClass: string }> = {
  basico: {
    badgeColor: 'bg-slate-100 text-slate-700 border-slate-300',
    accentColor: 'border-slate-300',
    buttonClass: 'bg-slate-800 text-white hover:bg-slate-900',
  },
  medio: {
    badgeColor: 'bg-brand/10 text-brand border-brand/30',
    accentColor: 'border-brand ring-2 ring-brand/20',
    buttonClass: 'bg-brand text-white hover:bg-brand-dark shadow-md shadow-brand/20',
  },
  premium: {
    badgeColor: 'bg-gradient-to-r from-amber-500/10 to-purple-500/10 text-purple-800 border-purple-300',
    accentColor: 'border-purple-500 ring-2 ring-purple-500/20 shadow-lg',
    buttonClass: 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:from-purple-700 hover:to-indigo-700 shadow-md shadow-purple-500/25',
  },
};

export default function Plans() {
  const { t } = useTranslation('finance');
  const { push } = useNotifications();
  const [currentPlan, setCurrentPlan] = useState<PlanTier>(getActivePlan());
  const [updating, setUpdating] = useState(false);
  const [successPlan, setSuccessPlan] = useState<PlanTier | null>(null);

  useEffect(() => {
    const handlePlanChange = () => {
      setCurrentPlan(getActivePlan());
    };
    window.addEventListener('xupply_plan_changed', handlePlanChange);
    return () => window.removeEventListener('xupply_plan_changed', handlePlanChange);
  }, []);

  const handleSelectPlan = async (planId: PlanTier) => {
    if (planId === currentPlan) return;
    setUpdating(true);
    try {
      // El plan solo se activa cuando el backend lo confirma: pago gratuito
      // (básico) al instante, o redirección a Wompi para los planes de pago.
      const res = await api<{
        activated?: boolean;
        checkout_url?: string;
        plan: string;
        amount_cop?: number;
      }>('/payments/checkout/subscription', {
        method: 'POST',
        body: JSON.stringify({ plan: planId }),
      });

      if (res.checkout_url) {
        window.location.href = res.checkout_url;
        return;
      }

      setActivePlan(planId);
      setCurrentPlan(planId);
      const planName = t(`plans.full_names.${planId}`);
      setSuccessPlan(planId);
      push({
        message: t('plans.updated', { plan: planName }),
        at: new Date().toISOString(),
      });
      setTimeout(() => setSuccessPlan(null), 5000);
    } catch (err) {
      toast((err as Error).message, 'error');
    } finally {
      setUpdating(false);
    }
  };

  const planDetails = TIERS.map((id) => ({
    id,
    name: t(`plans.names.${id}`),
    subtitle: t(`plans.subtitles.${id}`),
    badge: t(`plans.badges.${id}`),
    price: t(`plans.prices.${id}`),
    billing: t(`plans.billing.${id}`),
    ...CARD_STYLES[id],
  }));

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-brand-dark p-6 sm:p-10 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-brand/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold backdrop-blur-sm border border-white/20 mb-3">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>{t('plans.eyebrow')}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
            {t('plans.title')}
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-300">{t('plans.subtitle')}</p>

          <div className="mt-6 inline-flex flex-wrap items-center gap-3 rounded-2xl bg-white/10 backdrop-blur-md p-3 border border-white/10">
            <span className="text-xs text-slate-300 font-medium">{t('plans.current_plan')}</span>
            <span className="rounded-xl bg-emerald-500 text-white text-xs font-bold px-3 py-1 uppercase tracking-wider shadow-sm flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
              {t(`plans.names.${currentPlan}`)}
            </span>
            <span className="text-xs text-slate-300">({t(`plans.prices.${currentPlan}`)})</span>
          </div>
        </div>
      </div>

      {successPlan && (
        <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-300 p-4 text-sm font-semibold text-emerald-800 flex items-center justify-between shadow-sm animate-fade-in">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold">
              <IconCheck className="w-4 h-4 text-emerald-600" />
            </div>
            <span>{t('plans.success', { plan: t(`plans.full_names.${successPlan}`) })}</span>
          </div>
          <button onClick={() => setSuccessPlan(null)} className="text-emerald-600 hover:text-emerald-900 p-1" aria-label={t('plans.close')}>
            <IconClose className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Cards Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {planDetails.map((p) => {
          const isActive = currentPlan === p.id;
          return (
            <div
              key={p.id}
              className={`relative flex flex-col rounded-3xl bg-white p-7 transition-all duration-300 border-2 ${
                isActive ? p.accentColor : 'border-slate-200 hover:border-slate-300 hover:shadow-md'
              }`}
            >
              {isActive && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-emerald-600 px-4 py-1 text-xs font-black uppercase tracking-wider text-white shadow-md flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-white animate-ping" />
                  <span>{t('plans.active_badge')}</span>
                </div>
              )}

              <div className="flex items-center justify-between gap-2 mb-2">
                <span className={`rounded-full border px-3 py-1 text-xs font-extrabold ${p.badgeColor}`}>
                  {p.badge}
                </span>
                <span className="text-xs text-slate-400 font-mono">{t('plans.tier', { tier: p.id.toUpperCase() })}</span>
              </div>

              <h3 className="text-2xl font-black text-slate-900">{p.name}</h3>
              <p className="text-xs text-slate-500 mb-4">{p.subtitle}</p>

              <div className="mb-6 flex items-baseline gap-1.5 border-b border-slate-100 pb-5">
                <span className="text-4xl font-black text-slate-900 tracking-tight">{p.price}</span>
                <span className="text-xs font-semibold text-slate-500">{p.billing}</span>
              </div>

              <div className="mb-6 flex-1 space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{t('plans.features_title')}</p>
                <ul className="space-y-2.5 text-xs text-slate-700">
                  {FEATURE_KEYS.map((feature) => {
                    const included = INCLUDED[p.id][feature];
                    return (
                      <li key={feature} className="flex items-start gap-2.5">
                        {included ? (
                          <span className="h-4 w-4 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                            <IconCheck className="w-2.5 h-2.5" />
                          </span>
                        ) : (
                          <span className="h-4 w-4 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center shrink-0 mt-0.5">
                            <IconClose className="w-2.5 h-2.5" />
                          </span>
                        )}
                        <span className={included ? 'font-medium text-slate-800' : 'text-slate-400 line-through'}>
                          {t(`plans.features.${p.id}.${feature}`)}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <button
                onClick={() => handleSelectPlan(p.id)}
                disabled={isActive || updating}
                className={`w-full rounded-2xl py-3.5 text-sm font-bold transition active:scale-98 ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-700 border-2 border-emerald-300 cursor-default'
                    : p.buttonClass
                }`}
              >
                {isActive
                  ? t('plans.buttons.active')
                  : p.id === 'basico'
                    ? t('plans.buttons.basico')
                    : t('plans.buttons.paid', { price: p.price })}
              </button>
            </div>
          );
        })}
      </div>

      {/* Feature Matrix Table */}
      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 bg-slate-50/70 p-5">
          <h2 className="text-lg font-bold text-slate-800">{t('plans.matrix.title')}</h2>
          <p className="text-xs text-slate-500">{t('plans.matrix.subtitle')}</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b bg-slate-100/70 font-black uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">{t('plans.matrix.columns.module')}</th>
                {TIERS.map((tier) => (
                  <th key={tier} className="px-5 py-3 text-center">{t(`plans.matrix.columns.${tier}`)}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {MATRIX_ROWS.map((row) => (
                <tr key={row}>
                  <td className="px-5 py-3 font-semibold text-slate-800">
                    {t(`plans.matrix.rows.${row}.label`)}
                  </td>
                  {TIERS.map((tier) => {
                    const tone = t(`plans.matrix.rows.${row}.${tier}_tone`);
                    const toneClass =
                      tone === 'close'
                        ? 'text-slate-400'
                        : tone === 'warn'
                          ? 'text-amber-600 font-bold'
                          : tone === 'star'
                            ? 'text-purple-600 font-black'
                            : 'text-emerald-600 font-bold';
                    return (
                      <td key={tier} className={`px-5 py-3 text-center ${toneClass}`}>
                        <span className="inline-flex items-center gap-1 justify-center">
                          {tone === 'close' && <IconClose className="w-3.5 h-3.5" />}
                          {tone === 'check' && <IconCheck className="w-3.5 h-3.5" />}
                          {tone === 'star' && <IconStar className="w-3.5 h-3.5 fill-purple-600" />}
                          {t(`plans.matrix.rows.${row}.${tier}`)}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
