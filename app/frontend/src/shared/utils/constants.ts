import i18n from '../i18n';

export const ORDER_STATUS: Record<string, { label: string; color: string }> = {
  nuevo: { get label() { return i18n.t('status.nuevo', { ns: 'orders' }); }, color: 'bg-blue-100 text-blue-700' },
  confirmado: { get label() { return i18n.t('status.confirmado', { ns: 'orders' }); }, color: 'bg-yellow-100 text-yellow-700' },
  preparando: { get label() { return i18n.t('status.preparando', { ns: 'orders' }); }, color: 'bg-orange-100 text-orange-700' },
  despachado: { get label() { return i18n.t('status.despachado', { ns: 'orders' }); }, color: 'bg-purple-100 text-purple-700' },
  en_camino: { get label() { return i18n.t('status.en_camino', { ns: 'orders' }); }, color: 'bg-indigo-100 text-indigo-700' },
  entregado: { get label() { return i18n.t('status.entregado', { ns: 'orders' }); }, color: 'bg-green-100 text-green-700' },
  cancelado: { get label() { return i18n.t('status.cancelado', { ns: 'orders' }); }, color: 'bg-red-100 text-red-700' },
};

export const DELIVERY_STATUS: Record<string, { label: string; color: string }> = {
  asignado: { get label() { return i18n.t('status.delivery.asignado'); }, color: 'bg-blue-100 text-blue-700' },
  recibido: { get label() { return i18n.t('status.delivery.recibido', { defaultValue: 'Recibido' }); }, color: 'bg-cyan-100 text-cyan-700' },
  en_camino: { get label() { return i18n.t('status.delivery.en_camino'); }, color: 'bg-indigo-100 text-indigo-700' },
  llegando: { get label() { return i18n.t('status.delivery.llegando'); }, color: 'bg-orange-100 text-orange-700' },
  entregado: { get label() { return i18n.t('status.delivery.entregado'); }, color: 'bg-green-100 text-green-700' },
  fallido: { get label() { return i18n.t('status.delivery.fallido'); }, color: 'bg-red-100 text-red-700' },
};

export const INVOICE_STATUS: Record<string, { label: string; color: string }> = {
  borrador: { get label() { return i18n.t('status.invoice.borrador'); }, color: 'bg-gray-100 text-gray-700' },
  emitida: { get label() { return i18n.t('status.invoice.emitida'); }, color: 'bg-blue-100 text-blue-700' },
  pagada: { get label() { return i18n.t('status.invoice.pagada'); }, color: 'bg-green-100 text-green-700' },
  anulada: { get label() { return i18n.t('status.invoice.anulada'); }, color: 'bg-red-100 text-red-700' },
};

export const INVOICE_TRANSITIONS: Record<string, string[]> = {
  borrador: ['emitida', 'anulada'],
  emitida: ['pagada', 'anulada'],
  pagada: ['anulada'],
  anulada: [],
};

export const SUPPLIER_FLOW = ['confirmado', 'preparando', 'despachado', 'en_camino', 'entregado'];

export function formatMoney(n: number | string, locale = 'es-CO') {
  return `$${Number(n).toLocaleString(locale, { maximumFractionDigits: 0 })}`;
}

export function formatDate(iso?: string | null, locale = 'es-CO') {
  if (!iso) return '—';
  return new Date(iso).toLocaleString(locale);
}