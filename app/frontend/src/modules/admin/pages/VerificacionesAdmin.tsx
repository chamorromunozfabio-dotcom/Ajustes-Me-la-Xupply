import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import i18n from '../../../shared/i18n';
import { api, getApiOrigin, getToken } from '../../../shared/api/client';
import Modal from '../../../shared/ui/Modal';
import { IconClose, IconDocument } from '../../../shared/ui/Icons';
import { toast } from '../../../shared/utils/feedback';
import {
  VerificationDetail,
  VerificationDocumentMeta,
  VerificationRequestSummary,
  VerificationStatus,
} from '../../../shared/types';
import {
  VERIFICATION_DOC_LABELS,
  VERIFICATION_STATUS_META,
  formatBytes,
} from '../../../shared/utils/verification';

const TABS: Array<{ key: VerificationStatus | 'todas'; labelKey: string }> = [
  { key: 'pendiente', labelKey: 'verifications.tabs.pending' },
  { key: 'subsanacion', labelKey: 'verifications.tabs.correction' },
  { key: 'rechazado', labelKey: 'verifications.tabs.rejected' },
  { key: 'verificado', labelKey: 'verifications.tabs.verified' },
  { key: 'todas', labelKey: 'verifications.tabs.all' },
];

const STATUS_I18N_KEY: Record<VerificationStatus, string> = {
  pendiente: 'verifications.status.pending',
  subsanacion: 'verifications.status.correction',
  verificado: 'verifications.status.verified',
  rechazado: 'verifications.status.rejected',
};

const DOC_ORDER = ['rut', 'camara_comercio', 'cedula_representante'];

const REASON_KEYS: Record<'rechazar' | 'subsanar', string[]> = {
  rechazar: [
    'verifications.reasons.reject.illegible',
    'verifications.reasons.reject.expired',
    'verifications.reasons.reject.mismatch',
  ],
  subsanar: [
    'verifications.reasons.correction.rut',
    'verifications.reasons.correction.chamber',
    'verifications.reasons.correction.id',
  ],
};

const WAITING_TONE_CLASS: Record<'normal' | 'warn' | 'late', string> = {
  normal: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
  warn: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
  late: 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
};

function formatDate(value?: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString(i18n.language === 'en' ? 'en-US' : 'es-CO', { dateStyle: 'medium', timeStyle: 'short' });
}

function formatShortDate(value?: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString(i18n.language === 'en' ? 'en-US' : 'es-CO', { dateStyle: 'medium' });
}

function daysWaiting(value?: string | null): string {
  if (!value) return '';
  const diff = Date.now() - new Date(value).getTime();
  const days = Math.floor(diff / 86_400_000);
  if (days <= 0) {
    const hours = Math.max(1, Math.floor(diff / 3_600_000));
    return `${hours} h`;
  }
  return `${days} d`;
}

function sortRequests(
  list: VerificationRequestSummary[],
  order: 'oldest' | 'newest'
): VerificationRequestSummary[] {
  return [...list].sort((a, b) => {
    const aTime = new Date(a.submitted_at || a.created_at || 0).getTime();
    const bTime = new Date(b.submitted_at || b.created_at || 0).getTime();
    return order === 'oldest' ? aTime - bTime : bTime - aTime;
  });
}

function waitingTone(value?: string | null): 'normal' | 'warn' | 'late' {
  if (!value) return 'normal';
  const hours = (Date.now() - new Date(value).getTime()) / 3_600_000;
  if (hours >= 48) return 'late';
  if (hours >= 24) return 'warn';
  return 'normal';
}

/** La mesa de trabajo ocupa dos columnas solo cuando hay ancho suficiente. */
function useIsWide(): boolean {
  const [isWide, setIsWide] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 1280px)').matches
  );

  useEffect(() => {
    const media = window.matchMedia('(min-width: 1280px)');
    const onChange = (event: MediaQueryListEvent) => setIsWide(event.matches);
    media.addEventListener?.('change', onChange);
    return () => media.removeEventListener?.('change', onChange);
  }, []);

  return isWide;
}

export default function VerificacionesAdmin() {
  const { t } = useTranslation('admin');
  const entityLabel = (kind: string) =>
    kind === 'restaurante' ? t('common.restaurant') : t('common.supplier');

  const [tab, setTab] = useState<VerificationStatus | 'todas'>('pendiente');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<'oldest' | 'newest'>('oldest');
  const [items, setItems] = useState<VerificationRequestSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [summary, setSummary] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState('');

  const [selected, setSelected] = useState<VerificationRequestSummary | null>(null);
  const [detail, setDetail] = useState<VerificationDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');

  const [reason, setReason] = useState('');
  const [pendingDecision, setPendingDecision] = useState<'aprobar' | 'rechazar' | 'subsanar' | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');

  const [note, setNote] = useState('');
  const [preview, setPreview] = useState<{ url: string; mime: string; name: string } | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const previewUrlRef = useRef<string | null>(null);
  const detailPanelRef = useRef<HTMLDivElement | null>(null);

  const isWide = useIsWide();

  const loadSummary = useCallback(async () => {
    try {
      const data = await api<Record<string, number>>('/verification/summary');
      setSummary(data);
    } catch {
      /* el listado ya muestra el error principal */
    }
  }, []);

  const loadList = useCallback(async (): Promise<{ items: VerificationRequestSummary[]; total: number } | null> => {
    setLoading(true);
    setListError('');
    try {
      const params = new URLSearchParams({ status: tab, limit: '60' });
      if (query.trim()) params.set('q', query.trim());
      const data = await api<{ items: VerificationRequestSummary[]; total: number }>(
        `/verification/requests?${params.toString()}`
      );
      const nextItems = data.items ?? [];
      const nextTotal = data.total ?? 0;
      setItems(nextItems);
      setTotal(nextTotal);
      return { items: nextItems, total: nextTotal };
    } catch (err) {
      setListError((err as Error).message || t('verifications.error.load_list'));
      return null;
    } finally {
      setLoading(false);
    }
  }, [tab, query, t]);

  useEffect(() => {
    void loadSummary();
  }, [loadSummary]);

  useEffect(() => {
    const timer = setTimeout(() => void loadList(), query ? 300 : 0);
    return () => clearTimeout(timer);
  }, [loadList, query]);

  const openDetail = async (
    request: VerificationRequestSummary,
    options?: { keepNotice?: boolean }
  ) => {
    setSelected(request);
    setDetail(null);
    setDetailError('');
    setReason('');
    setPendingDecision(null);
    if (!options?.keepNotice) setNotice('');
    setNote('');
    closePreview();
    setDetailLoading(true);
    detailPanelRef.current?.scrollTo({ top: 0 });
    try {
      const data = await api<VerificationDetail>(
        `/verification/requests/${request.entity_type}/${request.id}`
      );
      setDetail(data);
      setReason(data.entity.verification_reason ?? '');
    } catch (err) {
      setDetailError((err as Error).message || t('verifications.error.open_detail'));
    } finally {
      setDetailLoading(false);
    }
  };

  const closeDetail = () => {
    setSelected(null);
    setDetail(null);
    setDetailError('');
    closePreview();
  };

  const refreshAll = async () => {
    await Promise.all([loadSummary(), loadList()]);
    if (selected) {
      try {
        const data = await api<VerificationDetail>(
          `/verification/requests/${selected.entity_type}/${selected.id}`
        );
        setDetail(data);
      } catch {
        /* se conserva el detalle actual */
      }
    }
  };

  const closePreview = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
    setPreview(null);
  };

  const loadPreview = async (kind: string, id: number, doc: VerificationDocumentMeta) => {
    setPreviewLoading(true);
    setDetailError('');
    try {
      const token = getToken();
      const res = await fetch(
        `${getApiOrigin()}/api/verification/requests/${kind}/${id}/documents/${doc.doc_type}`,
        { headers: token ? { Authorization: `Bearer ${token}` } : {} }
      );
      if (!res.ok) throw new Error(t('verifications.error.open_document'));
      const blob = await res.blob();
      closePreview();
      const url = URL.createObjectURL(blob);
      previewUrlRef.current = url;
      setPreview({ url, mime: doc.mime_type, name: doc.file_name });
    } catch (err) {
      setDetailError((err as Error).message || t('verifications.error.open_document_fallback'));
    } finally {
      setPreviewLoading(false);
    }
  };

  const submitDecision = async () => {
    if (!selected || !pendingDecision) return;
    if (pendingDecision !== 'aprobar' && reason.trim().length < 5) {
      setDetailError(t('verifications.error.reason_short'));
      return;
    }
    setSaving(true);
    setDetailError('');
    try {
      await api(`/verification/requests/${selected.entity_type}/${selected.id}/decision`, {
        method: 'POST',
        body: JSON.stringify({ decision: pendingDecision, reason: reason.trim() }),
      });
      const message =
        pendingDecision === 'aprobar'
          ? t('verifications.notice.approved')
          : pendingDecision === 'rechazar'
          ? t('verifications.notice.rejected')
          : t('verifications.notice.correction');
      toast(message, 'success');
      setPendingDecision(null);

      const refreshed = await loadList();
      void loadSummary();
      if (refreshed) {
        const currentKey = `${selected.entity_type}-${selected.id}`;
        const next = sortRequests(refreshed.items, sort).find(
          (item) => `${item.entity_type}-${item.id}` !== currentKey
        );
        if (next) {
          setNotice(t('verifications.notice.next'));
          void openDetail(next, { keepNotice: true });
        } else {
          setNotice(message);
          setSelected(null);
          setDetail(null);
        }
      } else {
        setNotice(message);
      }
    } catch (err) {
      setDetailError((err as Error).message || t('verifications.error.save_decision'));
    } finally {
      setSaving(false);
    }
  };

  const addNote = async () => {
    if (!selected || note.trim().length < 2) return;
    setSaving(true);
    setDetailError('');
    try {
      await api(`/verification/requests/${selected.entity_type}/${selected.id}/notes`, {
        method: 'POST',
        body: JSON.stringify({ note: note.trim() }),
      });
      setNote('');
      const data = await api<VerificationDetail>(
        `/verification/requests/${selected.entity_type}/${selected.id}`
      );
      setDetail(data);
    } catch (err) {
      setDetailError((err as Error).message || t('verifications.error.save_note'));
    } finally {
      setSaving(false);
    }
  };

  const status = detail?.entity.verification_status ?? selected?.verification_status ?? 'pendiente';
  const canDecide = status !== 'verificado';
  const docsByType = useMemo(() => {
    const map = new Map<string, VerificationDocumentMeta>();
    for (const doc of detail?.documents ?? []) map.set(doc.doc_type, doc);
    return map;
  }, [detail]);

  const sortedItems = useMemo(() => sortRequests(items, sort), [items, sort]);

  const reasonKeys =
    pendingDecision === 'rechazar' || pendingDecision === 'subsanar'
      ? REASON_KEYS[pendingDecision]
      : [];

  const detailBody = detailLoading ? (
    <div className="space-y-3">
      <div className="h-6 w-1/2 animate-pulse rounded bg-slate-200 dark:bg-slate-700" />
      <div className="h-24 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
      <div className="h-24 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
    </div>
  ) : detailError && !detail ? (
    <p className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
      {detailError}
    </p>
  ) : detail ? (
    <div className="space-y-4">
      {notice && (
        <p
          role="status"
          aria-live="polite"
          className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
        >
          {notice}
        </p>
      )}

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {t('verifications.detail.identity_line', {
              nit: detail.entity.nit || '—',
              city: detail.entity.city || '—',
              category: detail.entity.category || t('verifications.detail.no_category'),
            })}
          </p>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
            {t('verifications.detail.address_line', { address: detail.entity.address || '—' })}
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {t('verifications.detail.representative_line', {
              name: detail.entity.legal_rep_name || '—',
              doc: detail.entity.legal_rep_document || '—',
            })}
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {t('verifications.detail.contact_line', {
              email: detail.entity.email || '—',
              phone: detail.entity.phone || '—',
            })}
          </p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${VERIFICATION_STATUS_META[status].badge}`}>
          {t(STATUS_I18N_KEY[status], { defaultValue: VERIFICATION_STATUS_META[status].label })}
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <span
          className={`rounded-lg px-2 py-1 text-[10px] font-bold ${
            detail.checks.nit_valid
              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
              : 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
          }`}
        >
          {detail.checks.nit_valid ? t('verifications.checks.nit_valid') : t('verifications.checks.nit_invalid')}
        </span>
        <span
          className={`rounded-lg px-2 py-1 text-[10px] font-bold ${
            detail.checks.documents_complete
              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
              : 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
          }`}
        >
          {detail.checks.documents_complete
            ? t('verifications.checks.complete')
            : t('verifications.checks.missing', { count: detail.missing.length })}
        </span>
        {detail.checks.nit_duplicate_other_type && (
          <span className="rounded-lg bg-amber-100 px-2 py-1 text-[10px] font-bold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
            {t('verifications.checks.nit_duplicate')}
          </span>
        )}
        {detail.checks.email_duplicate_count > 0 && (
          <span className="rounded-lg bg-amber-100 px-2 py-1 text-[10px] font-bold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
            {t('verifications.checks.email_duplicate', { count: detail.checks.email_duplicate_count })}
          </span>
        )}
      </div>

      {detail.entity.verification_reason && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
          <span className="font-bold">{t('verifications.detail.last_observation')}</span>
          {detail.entity.verification_reason}
        </div>
      )}

      {/* Expediente */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-700">
        <p className="border-b border-slate-100 px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:text-slate-400">
          {t('verifications.list.documents')}
        </p>
        <ul className="divide-y divide-slate-100 dark:divide-slate-800">
          {DOC_ORDER.map((docType) => {
            const doc = docsByType.get(docType);
            return (
              <li key={docType} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
                    {t(`verifications.doc.${docType}`, { defaultValue: VERIFICATION_DOC_LABELS[docType] || docType })}
                  </p>
                  <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                    {doc ? `${doc.file_name} · ${formatBytes(doc.size_bytes)} · ${formatDate(doc.uploaded_at)}` : t('verifications.detail.not_uploaded')}
                  </p>
                </div>
                {doc && (
                  <button
                    type="button"
                    onClick={() => void loadPreview(detail.entity_type, detail.entity.id, doc)}
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {previewLoading ? t('verifications.detail.opening') : t('common.view')}
                  </button>
                )}
              </li>
            );
          })}
        </ul>

        {preview && (
          <div className="border-t border-slate-100 p-3 dark:border-slate-800">
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="truncate text-[11px] font-semibold text-slate-600 dark:text-slate-300">{preview.name}</p>
              <button
                type="button"
                onClick={closePreview}
                className="text-[11px] font-bold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
              >
                {t('verifications.detail.close_preview')}
              </button>
            </div>
            {preview.mime === 'application/pdf' ? (
              <iframe title={t('verifications.detail.document_title')} src={preview.url} className="h-80 w-full rounded-lg border border-slate-200 dark:border-slate-700" />
            ) : (
              <img
                src={preview.url}
                alt={preview.name}
                className="max-h-80 w-full rounded-lg border border-slate-200 object-contain dark:border-slate-700"
              />
            )}
          </div>
        )}
      </div>

      {/* Solicitantes */}
      <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {t('verifications.detail.account_users')}
        </p>
        <ul className="mt-1.5 space-y-1">
          {detail.users.map((user) => (
            <li key={user.id} className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="font-semibold text-slate-700 dark:text-slate-200">
                {user.name} · @{user.username}
              </span>
              <span className="text-slate-500 dark:text-slate-400">
                {user.email || t('verifications.detail.no_email_lower')} · {user.is_active ? t('verifications.detail.active_lower') : t('verifications.detail.blocked')}
              </span>
            </li>
          ))}
          {detail.users.length === 0 && (
            <li className="text-[11px] text-slate-500 dark:text-slate-400">{t('verifications.detail.no_users')}</li>
          )}
        </ul>
      </div>

      {/* Historial */}
      <div className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {t('verifications.detail.history')}
        </p>
        <ul className="mt-1.5 space-y-1.5">
          {detail.events.map((event) => (
            <li key={event.id} className="text-[11px] text-slate-600 dark:text-slate-300">
              <span className="font-bold text-slate-800 dark:text-slate-100">{event.action}</span>
              {event.status_to ? ` → ${event.status_to}` : ''}
              {event.reason ? ` · ${event.reason}` : ''}
              <span className="text-slate-400">
                {' '}
                · {event.actor_name || t('common.system_lower')} · {formatDate(event.created_at)}
              </span>
            </li>
          ))}
          {detail.events.length === 0 && (
            <li className="text-[11px] text-slate-500 dark:text-slate-400">{t('verifications.detail.no_events')}</li>
          )}
        </ul>
      </div>

      {/* Nota interna */}
      <div className="rounded-xl border border-dashed border-slate-300 p-3 dark:border-slate-700">
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {t('verifications.note.title')}
        </p>
        <div className="mt-2 flex gap-2">
          <input
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder={t('verifications.note.placeholder')}
            className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
          />
          <button
            type="button"
            onClick={() => void addNote()}
            disabled={saving || note.trim().length < 2}
            className="rounded-xl bg-slate-800 px-3 py-2 text-xs font-bold text-white transition hover:bg-slate-900 disabled:opacity-50 dark:bg-slate-700 dark:hover:bg-slate-600"
          >
            {t('common.save')}
          </button>
        </div>
      </div>

      {detailError && detail && (
        <p className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
          {detailError}
        </p>
      )}
    </div>
  ) : null;

  // La decisión vive fuera del área con scroll para que los botones no se pierdan
  // al revisar expedientes largos.
  const decisionBox = canDecide && detail ? (
    <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        {t('verifications.decision.title')}
      </p>

      {pendingDecision ? (
        <div className="mt-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs dark:border-amber-500/40 dark:bg-amber-500/10">
          <p className="font-bold text-amber-900 dark:text-amber-200">
            {pendingDecision === 'aprobar'
              ? t('verifications.decision.confirm_approve')
              : pendingDecision === 'rechazar'
              ? t('verifications.decision.confirm_reject')
              : t('verifications.decision.confirm_correction')}
          </p>
          <textarea
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            rows={2}
            placeholder={t('verifications.decision.placeholder')}
            className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-800 dark:border-slate-600 dark:bg-slate-800 dark:text-white"
          />

          {reasonKeys.length > 0 && (
            <div className="mt-2">
              <p className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {t('verifications.decision.quick_reasons')}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {reasonKeys.map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setReason(t(key))}
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-left text-[10px] font-semibold leading-snug text-slate-600 transition hover:border-brand hover:text-brand dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-brand dark:hover:text-brand"
                  >
                    {t(key)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {detailError && (
            <p className="mt-2 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              {detailError}
            </p>
          )}

          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void submitDecision()}
              disabled={saving}
              className={`rounded-xl px-3 py-2 text-xs font-bold text-white transition disabled:opacity-60 ${
                pendingDecision === 'aprobar'
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : pendingDecision === 'rechazar'
                  ? 'bg-rose-600 hover:bg-rose-700'
                  : 'bg-amber-600 hover:bg-amber-700'
              }`}
            >
              {saving ? t('verifications.decision.saving') : t('verifications.decision.confirm')}
            </button>
            <button
              type="button"
              onClick={() => setPendingDecision(null)}
              disabled={saving}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-600 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
            >
              {t('common.cancel')}
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => setPendingDecision('aprobar')}
            disabled={!detail?.checks.documents_complete}
            className="rounded-xl bg-emerald-600 py-2 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            title={
              detail?.checks.documents_complete
                ? t('verifications.decision.approve_title')
                : t('verifications.decision.missing_documents_title')
            }
          >
            {t('verifications.decision.approve')}
          </button>
          <button
            type="button"
            onClick={() => setPendingDecision('subsanar')}
            className="rounded-xl bg-amber-600 py-2 text-xs font-bold text-white transition hover:bg-amber-700"
          >
            {t('verifications.decision.request_correction')}
          </button>
          <button
            type="button"
            onClick={() => setPendingDecision('rechazar')}
            className="rounded-xl bg-rose-600 py-2 text-xs font-bold text-white transition hover:bg-rose-700"
          >
            {t('verifications.decision.reject')}
          </button>
        </div>
      )}
    </div>
  ) : null;

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">{t('verifications.title')}</h1>
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
              {t('verifications.queue_badge', { count: summary.pendiente ?? 0 })}
            </span>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {t('verifications.subtitle')}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void refreshAll()}
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          {t('common.refresh')}
        </button>
      </header>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {(['pendiente', 'subsanacion', 'verificado', 'rechazado'] as VerificationStatus[]).map((key) => {
          const meta = VERIFICATION_STATUS_META[key];
          return (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`rounded-2xl border p-3 text-left transition ${
                tab === key
                  ? 'border-brand bg-brand/5 ring-1 ring-brand/30 dark:bg-brand/10'
                  : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <span className={`h-2 w-2 rounded-full ${meta.dot}`} />
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {t(STATUS_I18N_KEY[key], { defaultValue: meta.label })}
                </span>
              </div>
              <p className="mt-1 text-xl font-black text-slate-900 dark:text-white">{summary[key] ?? 0}</p>
            </button>
          );
        })}
      </div>

      {notice && !selected && (
        <p
          role="status"
          aria-live="polite"
          className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300"
        >
          {notice}
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        {/* Bandeja */}
        <section className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            {TABS.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition ${
                  tab === item.key
                    ? 'bg-brand text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {t(item.labelKey)}
              </button>
            ))}
          </div>

          <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t('verifications.search_placeholder')}
              className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-800 transition focus:outline-none focus:ring-2 focus:ring-brand/30 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value === 'newest' ? 'newest' : 'oldest')}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition focus:outline-none focus:ring-2 focus:ring-brand/30 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              aria-label={t('verifications.sort.label')}
            >
              <option value="oldest">{t('verifications.sort.oldest')}</option>
              <option value="newest">{t('verifications.sort.newest')}</option>
            </select>
          </div>

          {listError && (
            <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              {listError}
            </div>
          )}

          <div className="mt-3 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-4 py-2.5 dark:border-slate-800">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t('verifications.list.title', { count: total })}
              </p>
              <p className="hidden text-right text-[11px] text-slate-400 sm:block">{t('verifications.list.hint')}</p>
            </div>

            {loading ? (
              <div className="space-y-2 p-4">
                {[0, 1, 2, 3].map((index) => (
                  <div key={index} className="h-16 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
                ))}
              </div>
            ) : sortedItems.length === 0 ? (
              <div className="px-4 py-12 text-center">
                <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{t('verifications.list.empty')}</p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {query ? t('verifications.list.empty_search') : t('verifications.list.empty_initial')}
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800 xl:max-h-[calc(100vh-19rem)] xl:overflow-y-auto">
                {sortedItems.map((item) => {
                  const meta = VERIFICATION_STATUS_META[item.verification_status];
                  const active =
                    selected?.entity_type === item.entity_type && selected?.id === item.id;
                  const waitingSource = item.submitted_at || item.created_at;
                  const tone = waitingTone(waitingSource);
                  return (
                    <li key={`${item.entity_type}-${item.id}`}>
                      <button
                        type="button"
                        onClick={() => void openDetail(item)}
                        aria-current={active ? 'true' : undefined}
                        className={`w-full px-4 py-3 text-left transition ${
                          active
                            ? 'bg-brand/5 ring-1 ring-inset ring-brand/30 dark:bg-brand/10'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                        }`}
                      >
                        <span className="flex items-start justify-between gap-2">
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-bold text-slate-900 dark:text-white">
                              {item.name}
                            </span>
                            <span className="block truncate text-[11px] text-slate-500 dark:text-slate-400">
                              {item.email || t('verifications.list.no_email')} · {item.city || t('verifications.list.no_city')}
                            </span>
                          </span>
                          <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${meta.badge}`}>
                            {t(STATUS_I18N_KEY[item.verification_status], { defaultValue: meta.label })}
                          </span>
                        </span>

                        <span className="mt-2 flex flex-wrap items-center gap-1.5 text-[10px] font-semibold">
                          <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            {entityLabel(item.entity_type)}
                          </span>
                          <span
                            className={`rounded-md px-1.5 py-0.5 ${
                              item.documents >= 3
                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                                : 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'
                            }`}
                          >
                            {t('verifications.list.documents_count', { count: item.documents })}
                          </span>
                          {item.verification_status !== 'verificado' && (
                            <span
                              className={`rounded-md px-1.5 py-0.5 ${WAITING_TONE_CLASS[tone]}`}
                              title={t('verifications.list.waiting')}
                            >
                              {daysWaiting(waitingSource)}
                            </span>
                          )}
                          <span className="font-normal text-slate-400">
                            {formatShortDate(waitingSource)}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>

        {/* Expediente en escritorio (mesa de trabajo) */}
        {isWide && (
          <aside className="min-w-0">
            <div className="sticky top-20 flex max-h-[calc(100dvh-16rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
              {selected ? (
                <>
                  <div className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-200 p-4 pb-3 dark:border-slate-800">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                        {entityLabel(selected.entity_type)}
                      </p>
                      <h2 className="truncate text-base font-black text-slate-900 dark:text-white">
                        {selected.name}
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={closeDetail}
                      aria-label={t('common.close')}
                      className="shrink-0 rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                    >
                      <IconClose className="h-4 w-4" />
                    </button>
                  </div>
                  {decisionBox && (
                    <div className="shrink-0 border-b border-slate-200 p-3 dark:border-slate-800">
                      {decisionBox}
                    </div>
                  )}
                  <div
                    ref={detailPanelRef}
                    className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4"
                  >
                    {detailBody}
                  </div>
                </>
              ) : (
                <div className="flex min-h-[320px] flex-col items-center justify-center px-6 py-10 text-center">
                  <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                    <IconDocument className="h-5 w-5" />
                  </span>
                  <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                    {t('verifications.workspace.empty_title')}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {t('verifications.workspace.empty_text')}
                  </p>
                </div>
              )}
            </div>
          </aside>
        )}
      </div>

      {selected && !isWide && (
        <Modal
          title={`${entityLabel(selected.entity_type)} · ${selected.name}`}
          onClose={closeDetail}
          maxWidth="max-w-4xl"
          footer={decisionBox}
        >
          {detailBody}
        </Modal>
      )}
    </div>
  );
}
