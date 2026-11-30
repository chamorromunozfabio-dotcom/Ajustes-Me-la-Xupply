export const money = (n: string | number, locale = 'es-CO') =>
  Number(n).toLocaleString(locale, { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });

import type { TFunction } from 'i18next';

type Translate = TFunction;

export const LEVEL_BADGE: Record<string, { key: string; color: string; dot: string }> = {
  critical: { key: 'critical', color: 'bg-rose-100 text-rose-700 border-rose-200', dot: 'bg-rose-500' },
  low: { key: 'low', color: 'bg-amber-100 text-amber-700 border-amber-200', dot: 'bg-amber-500' },
};

export const OFFER_BADGE: Record<string, string> = {
  pendiente: 'bg-blue-100 text-blue-700',
  aceptada: 'bg-emerald-100 text-emerald-700',
  rechazada: 'bg-rose-100 text-rose-700',
  expirada: 'bg-slate-100 text-slate-500',
};

export function timeLeft(iso: string, t: Translate): string {
  const ms = new Date(iso).getTime() - Date.now();
  if (ms <= 0) return t('radar:time.expired');
  const h = Math.floor(ms / 3600000);
  if (h >= 24) return t('radar:time.days', { count: Math.floor(h / 24) });
  if (h > 0) return t('radar:time.hours', { count: h });
  return t('radar:time.minutes', { count: Math.max(1, Math.floor(ms / 60000)) });
}
