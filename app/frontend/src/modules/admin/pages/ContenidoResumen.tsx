import '../components/ContentEditor.css';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  AppWindow,
  CheckCircle2,
  CircleSlash,
  ExternalLink,
  Eye,
  Globe2,
  RefreshCw,
  Sparkles,
  TriangleAlert,
} from 'lucide-react';
import { api } from '../../../shared/api/client';
import {
  getDefaultShellRoleStates,
  mergeShellRoleStates,
  SHELL_CONTENT_SLUG,
  SHELL_PREVIEW_ROLES,
  shellRoleLabel,
  type ShellPreviewRole,
  type ShellRoleStates,
} from '../../../shared/lib/shellContent';
import { LANDING_CONTENT_SLUG } from '../../../shared/lib/useLandingContent';
import Modal from '../../../shared/ui/Modal';
import AppLivePreview from '../components/AppLivePreview';

interface ContentRow {
  id: number;
  slug: string;
  body: unknown;
  is_active: boolean;
  updated_at?: string | null;
}

type SurfaceId = 'landing' | 'shell';

const SLUGS: Record<SurfaceId, string> = {
  landing: LANDING_CONTENT_SLUG,
  shell: SHELL_CONTENT_SLUG,
};

export default function ContenidoResumen() {
  const { t, i18n } = useTranslation('admin');
  const locale = i18n.language === 'en' ? 'en-US' : 'es-CO';
  const [rows, setRows] = useState<Record<SurfaceId, ContentRow | null>>({ landing: null, shell: null });
  const [shellStates, setShellStates] = useState<ShellRoleStates>(() => getDefaultShellRoleStates());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAppPreview, setShowAppPreview] = useState(false);
  const [previewRole, setPreviewRole] = useState<ShellPreviewRole>('admin');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const items = await api<ContentRow[]>('/admin/content');
      const next: Record<SurfaceId, ContentRow | null> = { landing: null, shell: null };
      if (Array.isArray(items)) {
        for (const surface of ['landing', 'shell'] as const) {
          next[surface] = items.find((item) => item.slug === SLUGS[surface]) ?? null;
        }
      }
      setRows(next);
      const shell = next.shell;
      setShellStates(
        shell?.body && typeof shell.body === 'object'
          ? mergeShellRoleStates(shell.body, shell.is_active)
          : getDefaultShellRoleStates()
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : t('content.hub.error'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => { load(); }, [load]);

  const publishedRoles = SHELL_PREVIEW_ROLES.filter((role) => shellStates[role]?.is_active).length;
  const activeCount = (rows.landing?.is_active ? 1 : 0) + publishedRoles;
  const totalItems = 1 + SHELL_PREVIEW_ROLES.length;
  const pendingCount = totalItems - activeCount;

  const statusLabel = (row: ContentRow | null) =>
    t(!row ? 'content.hub.status.unpublished' : row.is_active ? 'content.hub.status.published' : 'content.hub.status.disabled');

  const statusClass = (row: ContentRow | null) =>
    row?.is_active
      ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/40 dark:text-emerald-300'
      : row
        ? 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-300'
        : 'border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-400';

  const updatedLabel = (row: ContentRow | null) => {
    if (!row?.updated_at) return t('content.hub.status.never');
    const date = new Date(row.updated_at);
    if (Number.isNaN(date.getTime())) return t('content.hub.status.never');
    return t('content.hub.status.updated', { date: date.toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' }) });
  };

  const surfaceCard = (surface: SurfaceId) => {
    const isLanding = surface === 'landing';
    const Icon = isLanding ? Globe2 : AppWindow;
    const row = rows[surface];
    const viewClass = 'inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700';
    return (
      <article key={surface} className="flex h-full flex-col gap-4 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
        <div className="flex items-start justify-between gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sky-50 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300"><Icon className="h-5 w-5" /></span>
          <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide ${statusClass(row)}`}>
            {row?.is_active ? <CheckCircle2 className="h-3 w-3" /> : <CircleSlash className="h-3 w-3" />}
            {isLanding
              ? statusLabel(row)
              : loading
                ? t('content.hub.status.never')
                : t('content.hub.app.status_roles', { published: publishedRoles, total: SHELL_PREVIEW_ROLES.length })}
          </span>
        </div>

        <div className="space-y-1">
          <h2 className="text-base font-black text-slate-900 dark:text-white">{t(isLanding ? 'content.hub.landing.title' : 'content.hub.app.title')}</h2>
          <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">{t(isLanding ? 'content.hub.landing.description' : 'content.hub.app.description')}</p>
        </div>
        <p className="mt-auto text-[11px] font-medium text-slate-400 dark:text-slate-500">{updatedLabel(row)}</p>
        <div className="flex flex-wrap items-center gap-2">
          {isLanding ? (
            <a href="/landing" target="_blank" rel="noreferrer" className={viewClass}>{t('content.hub.landing.view')}<ExternalLink className="h-3.5 w-3.5" /></a>
          ) : (
            <button type="button" onClick={() => setShowAppPreview(true)} className={viewClass}>{t('content.hub.app.view')}<Eye className="h-3.5 w-3.5" /></button>
          )}
        </div>
      </article>
    );
  };

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <header className="relative overflow-hidden rounded-3xl border border-sky-200/70 bg-gradient-to-br from-sky-50 via-white to-indigo-50 p-5 shadow-sm dark:border-sky-900/60 dark:from-sky-950/60 dark:via-slate-900 dark:to-indigo-950/50">
        <div className="absolute -right-8 -top-10 h-32 w-32 rounded-full bg-sky-200/40 blur-2xl dark:bg-sky-500/10" />
        <div className="relative">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-sky-700 dark:text-sky-300">{t('content.hub.eyebrow')}</p>
          <h1 className="mt-1 text-2xl font-black tracking-tight text-slate-900 dark:text-white">{t('content.hub.title')}</h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">{t('content.hub.lead')}</p>
        </div>
      </header>

      {error ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300 sm:flex-row sm:items-center sm:justify-between">
          <span className="flex items-center gap-2"><TriangleAlert className="h-4 w-4 shrink-0" />{error}</span>
          <button type="button" onClick={load} className="inline-flex items-center gap-1.5 self-start rounded-lg border border-rose-300 px-3 py-1.5 text-xs font-bold transition hover:bg-rose-100 dark:border-rose-800 dark:hover:bg-rose-900/40 sm:self-auto"><RefreshCw className="h-3.5 w-3.5" />{t('content.hub.retry')}</button>
        </div>
      ) : null}

      <section className="grid gap-3 sm:grid-cols-3">
        {[
          { label: t('content.hub.stats.items'), value: totalItems, icon: Sparkles, tone: 'text-sky-600 dark:text-sky-300' },
          { label: t('content.hub.stats.published'), value: activeCount, icon: CheckCircle2, tone: 'text-emerald-600 dark:text-emerald-300' },
          { label: t('content.hub.stats.pending'), value: pendingCount, icon: CircleSlash, tone: 'text-amber-600 dark:text-amber-300' },
        ].map((stat) => (
          <div key={stat.label} className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
            <stat.icon className={`h-5 w-5 shrink-0 ${stat.tone}`} />
            <div>
              <p className="text-lg font-black leading-none text-slate-900 dark:text-white">{loading ? '—' : stat.value}</p>
              <p className="mt-1 text-[10px] font-extrabold uppercase tracking-wide text-slate-400 dark:text-slate-500">{stat.label}</p>
            </div>
          </div>
        ))}
      </section>

      <section className="grid gap-4 md:grid-cols-2">{surfaceCard('landing')}{surfaceCard('shell')}</section>

      <section>
        <article className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
          <div className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-300" /><h2 className="text-sm font-black text-slate-900 dark:text-white">{t('content.hub.checklist.title')}</h2></div>
          <ol className="mt-3 grid gap-2.5 sm:grid-cols-2">
            {[1, 2, 3, 4].map((index) => (
              <li key={index} className="flex gap-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[10px] font-black text-slate-500 dark:bg-slate-800 dark:text-slate-400">{index}</span>
                <span>{t(`content.hub.checklist.item${index}`)}</span>
              </li>
            ))}
          </ol>
        </article>
      </section>

      {showAppPreview ? (
        <Modal title={t('content.hub.app.preview_title')} onClose={() => setShowAppPreview(false)} maxWidth="max-w-2xl">
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2" aria-label={t('content.hub.app.preview_select')}>
              {SHELL_PREVIEW_ROLES.map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setPreviewRole(role)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold transition ${
                    previewRole === role
                      ? 'border-sky-500 bg-sky-50 text-sky-700 dark:border-sky-700 dark:bg-sky-950/50 dark:text-sky-200'
                      : 'border-slate-200 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800'
                  }`}
                >
                  {shellRoleLabel(role)}
                  {shellStates[role]?.is_active ? <CheckCircle2 className="h-3 w-3 text-emerald-500" /> : <CircleSlash className="h-3 w-3 text-amber-500" />}
                </button>
              ))}
            </div>
            <AppLivePreview content={shellStates[previewRole].content} role={previewRole} height={620} />
            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">{t('content.hub.app.preview_note')}</p>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}
