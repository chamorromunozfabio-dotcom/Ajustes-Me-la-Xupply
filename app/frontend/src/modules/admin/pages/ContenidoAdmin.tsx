import '../components/ContentEditor.css';
import { useEffect, useState } from 'react';
import {
  AppWindow,
  Eye,
  Globe2,
  Megaphone,
  Monitor,
  Newspaper,
  Palette,
  Rocket,
  Settings2,
  Smartphone,
  Tag,
  Target,
  Type,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { api } from '../../../shared/api/client';
import {
  getDefaultLandingContent,
  mergeLandingContent,
  type LandingContent,
} from '../../../shared/lib/landingContent';
import {
  getDefaultShellContent,
  mergeShellContent,
  SHELL_CONTENT_SLUG,
  type ShellContent,
} from '../../../shared/lib/shellContent';
import { LANDING_CONTENT_SLUG } from '../../../shared/lib/useLandingContent';
import {
  ContentField,
  humanize,
  type JsonValue,
} from '../components/ContentField';
import {
  ContentPreview,
  type PreviewSection,
} from '../components/ContentPreview';
import { ShellPreview } from '../components/ShellPreview';
import { useTranslation } from 'react-i18next';

interface ContentRow {
  id: number;
  slug: string;
  body: unknown;
  is_active: boolean;
}

type SurfaceId = 'landing' | 'shell';

interface EditorTab {
  id: PreviewSection;
  surface: SurfaceId;
  labelKey: string;
  icon: LucideIcon;
  keys: string[];
}

const SURFACES: { id: SurfaceId; labelKey: string; icon: LucideIcon }[] = [
  { id: 'landing', labelKey: 'content.surfaces.landing', icon: Globe2 },
  { id: 'shell', labelKey: 'content.surfaces.shell', icon: AppWindow },
];

const TABS: EditorTab[] = [
  { id: 'apariencia', surface: 'landing', labelKey: 'content.tabs.appearance', icon: Palette, keys: ['appearance'] },
  { id: 'inicio', surface: 'landing', labelKey: 'content.tabs.home', icon: Rocket, keys: ['nav', 'hero', 'marquee', 'stats', 'statuses', 'words'] },
  { id: 'producto', surface: 'landing', labelKey: 'content.tabs.product', icon: Settings2, keys: ['features', 'simulator'] },
  { id: 'confianza', surface: 'landing', labelKey: 'content.tabs.trust', icon: Users, keys: ['roles', 'steps', 'comparison', 'testimonials'] },
  { id: 'cierre', surface: 'landing', labelKey: 'content.tabs.closing', icon: Target, keys: ['cta', 'footer'] },
  { id: 'novedades', surface: 'landing', labelKey: 'content.tabs.news', icon: Newspaper, keys: ['banners', 'news'] },
  { id: 'shell-brand', surface: 'shell', labelKey: 'content.tabs.brand', icon: Tag, keys: ['brand'] },
  { id: 'shell-colors', surface: 'shell', labelKey: 'content.tabs.colors', icon: Palette, keys: ['appearance'] },
  { id: 'shell-labels', surface: 'shell', labelKey: 'content.tabs.labels', icon: Type, keys: ['labels'] },
  { id: 'shell-visibility', surface: 'shell', labelKey: 'content.tabs.visibility', icon: Eye, keys: ['visibility'] },
  { id: 'shell-notice', surface: 'shell', labelKey: 'content.tabs.notice', icon: Megaphone, keys: ['notice'] },
];

const SLUGS: Record<SurfaceId, string> = {
  landing: LANDING_CONTENT_SLUG,
  shell: SHELL_CONTENT_SLUG,
};

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export default function ContenidoAdmin({
  initialSurface = 'landing',
  showSurfaceSwitcher = true,
}: {
  initialSurface?: SurfaceId;
  showSurfaceSwitcher?: boolean;
}) {
  const { t, i18n } = useTranslation('admin');
  const language = i18n.resolvedLanguage ?? i18n.language;
  const [surface, setSurface] = useState<SurfaceId>(initialSurface);
  const [activeTab, setActiveTab] = useState<PreviewSection>(
    () => TABS.find((tab) => tab.surface === initialSurface)?.id ?? 'apariencia'
  );
  const [previewWide, setPreviewWide] = useState(true);
  const [rows, setRows] = useState<Record<SurfaceId, ContentRow | null>>({
    landing: null,
    shell: null,
  });
  const [landingDraft, setLandingDraft] = useState<LandingContent>(() => clone(getDefaultLandingContent()));
  const [shellDraft, setShellDraft] = useState<ShellContent>(() => clone(getDefaultShellContent()));
  const [dirty, setDirty] = useState<Record<SurfaceId, boolean>>({ landing: false, shell: false });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    api<ContentRow[]>('/admin/content')
      .then((items) => {
        if (!alive || !Array.isArray(items)) return;
        const landing = items.find((item) => item.slug === LANDING_CONTENT_SLUG) ?? null;
        const shell = items.find((item) => item.slug === SHELL_CONTENT_SLUG) ?? null;
        setRows({ landing, shell });
        setLandingDraft(
          landing?.body && typeof landing.body === 'object'
            ? mergeLandingContent(landing.body)
            : clone(getDefaultLandingContent())
        );
        setShellDraft(
          shell?.body && typeof shell.body === 'object'
            ? mergeShellContent(shell.body)
            : clone(getDefaultShellContent())
        );
      })
      .catch((err) => setError(err instanceof Error ? err.message : t('content.error.load')))
      .finally(() => setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  // Los defaults de la landing dependen del idioma: al cambiarlo se
  // reconstruyen sin sobrescribir ediciones todavía no guardadas.
  useEffect(() => {
    if (!dirty.landing) {
      const body = rows.landing?.body;
      setLandingDraft(
        body && typeof body === 'object'
          ? mergeLandingContent(body)
          : clone(getDefaultLandingContent())
      );
    }
    if (!dirty.shell) {
      const body = rows.shell?.body;
      setShellDraft(
        body && typeof body === 'object'
          ? mergeShellContent(body)
          : clone(getDefaultShellContent())
      );
    }
  }, [language]);

  const switchSurface = (next: SurfaceId) => {
    setSurface(next);
    setActiveTab(TABS.find((tab) => tab.surface === next)!.id);
    setMessage('');
    setError('');
  };

  const updateLanding = (key: keyof LandingContent, value: JsonValue) => {
    setLandingDraft((prev) => ({ ...prev, [key]: value } as LandingContent));
    setDirty((prev) => ({ ...prev, landing: true }));
    setMessage('');
  };

  const updateShell = (key: keyof ShellContent, value: JsonValue) => {
    setShellDraft((prev) => ({ ...prev, [key]: value } as ShellContent));
    setDirty((prev) => ({ ...prev, shell: true }));
    setMessage('');
  };

  const save = async () => {
    const row = rows[surface];
    const payload = surface === 'landing'
      ? {
          section: 'landing',
          kind: 'object',
          title: t('content.payload.title_landing'),
          label: t('content.payload.label_landing'),
          body: landingDraft,
          sort_order: 0,
          is_active: row?.is_active ?? true,
        }
      : {
          section: 'site',
          kind: 'object',
          title: t('content.payload.title_shell'),
          label: t('content.payload.label_shell'),
          body: shellDraft,
          sort_order: 0,
          is_active: row?.is_active ?? true,
        };

    setSaving(true);
    setError('');
    setMessage('');
    try {
      const saved = row
        ? await api<ContentRow>(`/admin/content/${row.id}`, {
            method: 'PUT',
            body: JSON.stringify(payload),
          })
        : await api<ContentRow>('/admin/content', {
            method: 'POST',
            body: JSON.stringify({ slug: SLUGS[surface], ...payload }),
          });

      setRows((prev) => ({ ...prev, [surface]: saved }));
      if (saved.body && typeof saved.body === 'object') {
        if (surface === 'landing') setLandingDraft(mergeLandingContent(saved.body));
        else setShellDraft(mergeShellContent(saved.body));
      }
      setDirty((prev) => ({ ...prev, [surface]: false }));
      setMessage(
        t(surface === 'landing'
          ? 'content.success.landing_saved'
          : 'content.success.shell_saved')
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : t('content.error.save'));
    } finally {
      setSaving(false);
    }
  };

  const toggle = async () => {
    const row = rows[surface];
    if (!row) {
      setError(t('content.save_before_publish'));
      return;
    }
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const updated = await api<ContentRow>(`/admin/content/${row.id}/toggle`, { method: 'PATCH' });
      setRows((prev) => ({ ...prev, [surface]: updated }));
      if (updated.body && typeof updated.body === 'object') {
        if (surface === 'landing') setLandingDraft(mergeLandingContent(updated.body));
        else setShellDraft(mergeShellContent(updated.body));
      }
      setDirty((prev) => ({ ...prev, [surface]: false }));
      setMessage(t(updated.is_active
        ? (surface === 'landing' ? 'content.success.landing_published' : 'content.success.shell_published')
        : 'content.success.unpublished'));
    } catch (err) {
      setError(err instanceof Error ? err.message : t('content.error.toggle'));
    } finally {
      setSaving(false);
    }
  };

  const restore = () => {
    const target = t(surface === 'landing' ? 'content.restore.target_landing' : 'content.restore.target_shell');
    if (!window.confirm(t('content.restore.confirm', { target }))) return;
    if (surface === 'landing') setLandingDraft(clone(getDefaultLandingContent()));
    else setShellDraft(clone(getDefaultShellContent()));
    setDirty((prev) => ({ ...prev, [surface]: true }));
    setMessage(t('content.success.restored'));
  };

  if (loading) {
    return <div className="p-6 text-sm text-slate-500">{t('content.loading')}</div>;
  }

  const currentRow = rows[surface];
  const tabs = TABS.filter((tab) => tab.surface === surface);
  const active = tabs.find((tab) => tab.id === activeTab) ?? tabs[0];

  return (
    <div className="ce">
      <header className="ce__header">
        <div>
          <p className="ce__eyebrow">{t('content.header.eyebrow')}</p>
          <h1>{t(surface === 'landing' ? 'content.header.title_landing' : 'content.header.title_shell')}</h1>
          <p className="ce__lead">
            {t(surface === 'landing' ? 'content.header.lead_landing' : 'content.header.lead_shell')}
          </p>
        </div>
        <div className="ce__header-side">
          <span className={`ce__status${currentRow?.is_active ? ' ce__status--on' : ''}`}>
            <i />
            {t(currentRow
              ? (currentRow.is_active ? 'content.status.published' : 'content.status.disabled')
              : 'content.status.unpublished')}
          </span>
          {dirty[surface] ? <span className="ce__status ce__status--dirty"><i />{t('content.status.dirty')}</span> : null}
          {surface === 'landing' ? (
            <a href="/landing" target="_blank" rel="noreferrer" className="ce__link">{t('content.header.view_landing')}</a>
          ) : null}
        </div>
      </header>

      {showSurfaceSwitcher ? (
        <div className="ce__surface" aria-label={t('content.aria.surface')}>
          {SURFACES.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                className={`${surface === item.id ? 'ce__surface--active' : ''}${dirty[item.id] ? ' ce__surface--dirty' : ''}`}
                onClick={() => switchSurface(item.id)}
              >
                <Icon size={14} className="ce__surface-icon" />
                {t(item.labelKey)}
              </button>
            );
          })}
        </div>
      ) : null}

      <div className="ce__toolbar">
        <button type="button" className="ce__btn ce__btn--primary" disabled={saving} onClick={save}>
          {t(saving ? 'content.toolbar.saving' : 'content.toolbar.save')}
        </button>
        <button type="button" className="ce__btn" disabled={saving} onClick={toggle}>
          {t(currentRow?.is_active ? 'content.toolbar.unpublish' : 'content.toolbar.publish')}
        </button>
        <button type="button" className="ce__btn ce__btn--ghost" onClick={restore}>
          {t('content.toolbar.restore')}
        </button>
      </div>

      {error ? <div className="ce__alert ce__alert--error">{error}</div> : null}
      {message ? <div className="ce__alert ce__alert--ok">{message}</div> : null}
      {!currentRow ? (
        <div className="ce__alert ce__alert--info">
          {t('content.alerts.no_content')}
        </div>
      ) : null}
      {currentRow && !currentRow.is_active ? (
        <div className="ce__alert ce__alert--warn">
          {t('content.alerts.disabled')}
        </div>
      ) : null}

      <div className="ce__layout">
        <section className="ce__editor">
          <nav className="ce__tabs" aria-label={t('content.aria.sections')}>
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  className={`ce__tab${activeTab === tab.id ? ' ce__tab--active' : ''}`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <Icon size={14} className="ce__tab-icon" />
                  {t(tab.labelKey)}
                </button>
              );
            })}
          </nav>

          <div className="ce__panel">
            <div className="ce__panel-head">
              <div>
                <p className="ce__eyebrow">{t('content.panel.editing')}</p>
                <h2>{t(active.labelKey)}</h2>
              </div>
              <span>{t('content.panel.blocks', { count: active.keys.length })}</span>
            </div>
            {active.keys.map((key, index) => (
              <details key={key} className="ce__section" open={index === 0}>
                <summary>
                  <span>{humanize(key, t)}</span>
                  <i>▾</i>
                </summary>
                <div className="ce__section-body">
                  {surface === 'landing' ? (
                    <ContentField
                      fieldKey={key}
                      label=""
                      value={landingDraft[key as keyof LandingContent] as JsonValue}
                      onChange={(value) => updateLanding(key as keyof LandingContent, value)}
                    />
                  ) : (
                    <ContentField
                      fieldKey={key}
                      label=""
                      value={shellDraft[key as keyof ShellContent] as unknown as JsonValue}
                      onChange={(value) => updateShell(key as keyof ShellContent, value)}
                    />
                  )}
                </div>
              </details>
            ))}
          </div>
        </section>

        <aside className="ce__preview">
          <div className="ce__preview-head">
            <div>
              <p className="ce__eyebrow">{t('content.preview.live')}</p>
              <h2>{t('content.preview.title')}</h2>
            </div>
            <div className="ce__preview-controls">
              <span>{t(active.labelKey)}</span>
              <div className="ce__device-toggle" role="group" aria-label={t('content.aria.preview_width')}>
                <button
                  type="button"
                  aria-label={t('content.aria.desktop')}
                  aria-pressed={previewWide}
                  className={previewWide ? 'ce__device--active' : ''}
                  onClick={() => setPreviewWide(true)}
                >
                  <Monitor size={13} />
                </button>
                <button
                  type="button"
                  aria-label={t('content.aria.mobile')}
                  aria-pressed={!previewWide}
                  className={!previewWide ? 'ce__device--active' : ''}
                  onClick={() => setPreviewWide(false)}
                >
                  <Smartphone size={13} />
                </button>
              </div>
            </div>
          </div>
          <div className={`ce__frame${previewWide ? '' : ' ce__frame--phone'}`}>
            <div className="ce__frame-bar">
              <span className="ce__dots"><i /><i /><i /></span>
              <span className="ce__frame-url">{surface === 'landing' ? 'xupply.app' : 'app.xupply'}</span>
              <span className="ce__live">{t('content.preview.live_upper')}</span>
            </div>
            <div className="ce__frame-body">
              {surface === 'landing' ? (
                <ContentPreview content={landingDraft} section={activeTab} />
              ) : (
                <ShellPreview content={shellDraft} />
              )}
            </div>
          </div>
          <p className="ce__preview-note">
            {t(surface === 'landing' ? 'content.preview.note_landing' : 'content.preview.note_shell')}
          </p>
        </aside>
      </div>
    </div>
  );
}
