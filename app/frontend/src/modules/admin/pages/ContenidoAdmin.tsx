import '../components/ContentEditor.css';
import { useEffect, useState } from 'react';
import {
  AppWindow,
  Globe2,
  Megaphone,
  Monitor,
  Newspaper,
  Palette,
  Rocket,
  Settings2,
  SlidersHorizontal,
  Smartphone,
  Tag,
  Target,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { api } from '../../../shared/api/client';
import {
  getDefaultLandingContent,
  mergeLandingContent,
  type LandingContent,
} from '../../../shared/lib/landingContent';
import {
  buildShellByRoleBody,
  getDefaultShellContent,
  getDefaultShellRoleStates,
  mergeShellContent,
  mergeShellRoleStates,
  SHELL_CONTENT_SLUG,
  SHELL_PREVIEW_ROLES,
  shellRoleLabel,
  type ShellContent,
  type ShellPreviewRole,
  type ShellRoleStates,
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
import AppLivePreview from '../components/AppLivePreview';

const SLUGS: Record<SurfaceId, string> = {
  landing: LANDING_CONTENT_SLUG,
  shell: SHELL_CONTENT_SLUG,
};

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
  descriptionKey: string;
  icon: LucideIcon;
  keys: string[];
}

const SURFACES: { id: SurfaceId; labelKey: string; icon: LucideIcon }[] = [
  { id: 'landing', labelKey: 'content.surfaces.landing', icon: Globe2 },
  { id: 'shell', labelKey: 'content.surfaces.shell', icon: AppWindow },
];

const LANDING_TABS: EditorTab[] = [
  { id: 'apariencia', surface: 'landing', labelKey: 'content.tabs.appearance', descriptionKey: 'content.tabs.desc_appearance', icon: Palette, keys: ['appearance'] },
  { id: 'inicio', surface: 'landing', labelKey: 'content.tabs.home', descriptionKey: 'content.tabs.desc_home', icon: Rocket, keys: ['nav', 'hero', 'marquee', 'stats', 'statuses', 'words'] },
  { id: 'producto', surface: 'landing', labelKey: 'content.tabs.product', descriptionKey: 'content.tabs.desc_product', icon: Settings2, keys: ['features', 'simulator'] },
  { id: 'confianza', surface: 'landing', labelKey: 'content.tabs.trust', descriptionKey: 'content.tabs.desc_trust', icon: Users, keys: ['roles', 'steps', 'comparison', 'testimonials'] },
  { id: 'cierre', surface: 'landing', labelKey: 'content.tabs.closing', descriptionKey: 'content.tabs.desc_closing', icon: Target, keys: ['cta', 'footer'] },
  { id: 'novedades', surface: 'landing', labelKey: 'content.tabs.news', descriptionKey: 'content.tabs.desc_news', icon: Newspaper, keys: ['banners', 'news'] },
];

const SHARED_SHELL_VISIBILITY: (keyof ShellContent['visibility'])[] = [
  'showBrandTagline',
  'showNotifications',
  'showUserChip',
  'showLogout',
  'showTheme',
  'showLanguage',
];

const SHELL_VISIBILITY_BY_ROLE: Record<ShellPreviewRole, (keyof ShellContent['visibility'])[]> = {
  admin: SHARED_SHELL_VISIBILITY,
  gerente: [...SHARED_SHELL_VISIBILITY, 'showCart'],
  proveedor_admin: SHARED_SHELL_VISIBILITY,
  domiciliario: SHARED_SHELL_VISIBILITY,
  verificador: SHARED_SHELL_VISIBILITY,
};

// Solo los textos que cada vista usa realmente: cabecera, menús propios y cuenta.
const SHELL_LABELS_BY_ROLE: Record<ShellPreviewRole, (keyof ShellContent['labels'])[]> = {
  admin: ['adminTagline', 'activity', 'users', 'roles', 'permissions', 'stores', 'verifications', 'logout'],
  gerente: ['restaurantTagline', 'home', 'market', 'management', 'catalog', 'orders', 'directory', 'cart', 'logout'],
  proveedor_admin: ['supplierTagline', 'home', 'sales', 'management', 'myCatalog', 'orders', 'clients', 'radar', 'logout'],
  domiciliario: ['driverTagline', 'assignedOrder', 'myRoute', 'logout'],
  verificador: ['verifierTagline', 'verifications', 'logout'],
};

function shellTabsForRole(role: ShellPreviewRole): EditorTab[] {
  const tabs: EditorTab[] = [
    { id: 'shell-brand', surface: 'shell', labelKey: 'content.tabs.brand', descriptionKey: 'content.tabs.desc_brand', icon: Tag, keys: ['brand'] },
    { id: 'shell-colors', surface: 'shell', labelKey: 'content.tabs.colors', descriptionKey: 'content.tabs.desc_colors', icon: Palette, keys: ['appearance'] },
  ];
  if (SHELL_LABELS_BY_ROLE[role].length > 0 || SHELL_VISIBILITY_BY_ROLE[role].length > 0) {
    tabs.push({
      id: 'shell-header',
      surface: 'shell',
      labelKey: 'content.tabs.header',
      descriptionKey: 'content.tabs.desc_header',
      icon: SlidersHorizontal,
      keys: ['labels', 'visibility'],
    });
  }
  tabs.push({ id: 'shell-notice', surface: 'shell', labelKey: 'content.tabs.notice', descriptionKey: 'content.tabs.desc_notice', icon: Megaphone, keys: ['notice'] });
  return tabs;
}

function pickShellKeys<T extends object>(source: T, keys: (keyof T)[]): JsonValue {
  return Object.fromEntries(keys.map((key) => [key, source[key]])) as JsonValue;
}

/** Devuelve solo los campos del shell que esa vista usa realmente. */
function shellFieldValue(content: ShellContent, key: keyof ShellContent, role: ShellPreviewRole): JsonValue {
  if (key === 'labels') return pickShellKeys(content.labels, SHELL_LABELS_BY_ROLE[role]);
  if (key === 'visibility') return pickShellKeys(content.visibility, SHELL_VISIBILITY_BY_ROLE[role]);
  return content[key] as unknown as JsonValue;
}

/** Fusiona el subconjunto editado sin borrar los campos de otros roles. */
function mergeShellField(content: ShellContent, key: keyof ShellContent, next: JsonValue): ShellContent {
  if (key === 'labels') {
    return { ...content, labels: { ...content.labels, ...(next as Partial<ShellContent['labels']>) } };
  }
  if (key === 'visibility') {
    return { ...content, visibility: { ...content.visibility, ...(next as Partial<ShellContent['visibility']>) } };
  }
  return { ...content, [key]: next } as ShellContent;
}

function shellFieldCount(key: keyof ShellContent, role: ShellPreviewRole): number {
  if (key === 'labels') return SHELL_LABELS_BY_ROLE[role].length;
  if (key === 'visibility') return SHELL_VISIBILITY_BY_ROLE[role].length;
  return 1;
}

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
    () => (initialSurface === 'landing' ? LANDING_TABS[0].id : shellTabsForRole('admin')[0].id)
  );
  const [previewWide, setPreviewWide] = useState(true);
  const [rows, setRows] = useState<Record<SurfaceId, ContentRow | null>>({ landing: null, shell: null });
  const [landingDraft, setLandingDraft] = useState<LandingContent>(() => clone(getDefaultLandingContent()));
  const [shellStates, setShellStates] = useState<ShellRoleStates>(() => getDefaultShellRoleStates());
  const [selectedRole, setSelectedRole] = useState<ShellPreviewRole>('admin');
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
        setShellStates(
          shell?.body && typeof shell.body === 'object'
            ? mergeShellRoleStates(shell.body, shell.is_active)
            : getDefaultShellRoleStates()
        );
      })
      .catch((err) => setError(err instanceof Error ? err.message : t('content.error.load')))
      .finally(() => setLoading(false));
    return () => { alive = false; };
  }, []);

  // Los defaults dependen del idioma: al cambiarlo se reconstruyen sin sobrescribir ediciones.
  useEffect(() => {
    if (!dirty.landing) {
      const body = rows.landing?.body;
      setLandingDraft(body && typeof body === 'object' ? mergeLandingContent(body) : clone(getDefaultLandingContent()));
    }
    if (!dirty.shell) {
      const body = rows.shell?.body;
      setShellStates(body && typeof body === 'object' ? mergeShellRoleStates(body, rows.shell?.is_active ?? true) : getDefaultShellRoleStates());
    }
  }, [language]);

  const switchSurface = (next: SurfaceId) => {
    setSurface(next);
    setActiveTab(next === 'landing' ? LANDING_TABS[0].id : shellTabsForRole(selectedRole)[0].id);
    setMessage('');
    setError('');
  };

  const switchRole = (role: ShellPreviewRole) => {
    setSelectedRole(role);
    if (surface === 'shell') {
      const nextTabs = shellTabsForRole(role);
      if (!nextTabs.some((tab) => tab.id === activeTab)) setActiveTab(nextTabs[0].id);
    }
    setMessage('');
    setError('');
  };

  const updateLanding = (key: keyof LandingContent, value: JsonValue) => {
    setLandingDraft((prev) => ({ ...prev, [key]: value } as LandingContent));
    setDirty((prev) => ({ ...prev, landing: true }));
    setMessage('');
  };

  const updateShell = (key: keyof ShellContent, value: JsonValue) => {
    setShellStates((prev) => ({
      ...prev,
      [selectedRole]: {
        ...prev[selectedRole],
        content: mergeShellField(prev[selectedRole].content, key, value),
      },
    }));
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
          body: buildShellByRoleBody(shellStates),
          sort_order: 0,
          // La fila pública permanece activa; la publicación se controla por rol dentro del body.
          is_active: true,
        };

    setSaving(true);
    setError('');
    setMessage('');
    try {
      const saved = row
        ? await api<ContentRow>(`/admin/content/${row.id}`, { method: 'PUT', body: JSON.stringify(payload) })
        : await api<ContentRow>('/admin/content', { method: 'POST', body: JSON.stringify({ slug: SLUGS[surface], ...payload }) });
      setRows((prev) => ({ ...prev, [surface]: saved }));
      if (saved.body && typeof saved.body === 'object') {
        if (surface === 'landing') setLandingDraft(mergeLandingContent(saved.body));
        else setShellStates(mergeShellRoleStates(saved.body, saved.is_active));
      }
      setDirty((prev) => ({ ...prev, [surface]: false }));
      setMessage(
        surface === 'landing'
          ? t('content.success.landing_saved')
          : t('content.success.shell_saved', { role: shellRoleLabel(selectedRole) })
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : t('content.error.save'));
    } finally {
      setSaving(false);
    }
  };

  const toggleRole = async () => {
    const row = rows.shell;
    if (!row) { setError(t('content.save_before_publish')); return; }
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const nextStates: ShellRoleStates = {
        ...shellStates,
        [selectedRole]: { ...shellStates[selectedRole], is_active: !shellStates[selectedRole].is_active },
      };
      const saved = await api<ContentRow>(`/admin/content/${row.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          section: 'site',
          kind: 'object',
          title: t('content.payload.title_shell'),
          label: t('content.payload.label_shell'),
          body: buildShellByRoleBody(nextStates),
          sort_order: 0,
          is_active: true,
        }),
      });
      setRows((prev) => ({ ...prev, shell: saved }));
      setShellStates(mergeShellRoleStates(saved.body, saved.is_active));
      setDirty((prev) => ({ ...prev, shell: false }));
      const isOn = nextStates[selectedRole].is_active;
      setMessage(t(isOn ? 'content.success.shell_published' : 'content.success.shell_unpublished', { role: shellRoleLabel(selectedRole) }));
    } catch (err) {
      setError(err instanceof Error ? err.message : t('content.error.toggle'));
    } finally {
      setSaving(false);
    }
  };

  const toggle = async () => {
    if (surface === 'shell') { await toggleRole(); return; }
    const row = rows.landing;
    if (!row) { setError(t('content.save_before_publish')); return; }
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const updated = await api<ContentRow>(`/admin/content/${row.id}/toggle`, { method: 'PATCH' });
      setRows((prev) => ({ ...prev, landing: updated }));
      setDirty((prev) => ({ ...prev, landing: false }));
      setMessage(t(updated.is_active ? 'content.success.landing_published' : 'content.success.unpublished'));
    } catch (err) {
      setError(err instanceof Error ? err.message : t('content.error.toggle'));
    } finally {
      setSaving(false);
    }
  };

  const restore = () => {
    const target = t(surface === 'landing' ? 'content.restore.target_landing' : 'content.restore.target_shell_role', { role: shellRoleLabel(selectedRole) });
    if (!window.confirm(t('content.restore.confirm', { target }))) return;
    if (surface === 'landing') setLandingDraft(clone(getDefaultLandingContent()));
    else setShellStates((prev) => ({ ...prev, [selectedRole]: { ...prev[selectedRole], content: clone(getDefaultShellContent()) } }));
    setDirty((prev) => ({ ...prev, [surface]: true }));
    setMessage(t('content.success.restored'));
  };

  if (loading) return <div className="p-6 text-sm text-slate-500">{t('content.loading')}</div>;

  const currentRow = rows[surface];
  const tabs = surface === 'landing' ? LANDING_TABS : shellTabsForRole(selectedRole);
  const active = tabs.find((tab) => tab.id === activeTab) ?? tabs[0];
  const shellActive = shellStates[selectedRole].is_active;
  const isPublished = surface === 'shell' ? shellActive : !!currentRow?.is_active;

  return (
    <div className="ce">
      <header className="ce__header">
        <div>
          <p className="ce__eyebrow">{t('content.header.eyebrow')}</p>
          <h1>{t(surface === 'landing' ? 'content.header.title_landing' : 'content.header.title_shell')}</h1>
          <p className="ce__lead">
            {t(surface === 'landing' ? 'content.header.lead_landing' : 'content.header.lead_shell_role', { role: shellRoleLabel(selectedRole) })}
          </p>
        </div>
        <div className="ce__header-side">
          <span className={`ce__status${isPublished ? ' ce__status--on' : ''}`}><i />{t(isPublished ? 'content.status.published' : currentRow && surface === 'landing' ? 'content.status.disabled' : 'content.status.unpublished')}</span>
          {dirty[surface] ? <span className="ce__status ce__status--dirty"><i />{t('content.status.dirty')}</span> : null}
          {surface === 'landing' ? <a href="/landing" target="_blank" rel="noreferrer" className="ce__link">{t('content.header.view_landing')}</a> : null}
        </div>
      </header>

      {showSurfaceSwitcher ? (
        <div className="ce__surface" aria-label={t('content.aria.surface')}>
          {SURFACES.map((item) => {
            const Icon = item.icon;
            return (
              <button key={item.id} type="button" className={`${surface === item.id ? 'ce__surface--active' : ''}${dirty[item.id] ? ' ce__surface--dirty' : ''}`} onClick={() => switchSurface(item.id)}>
                <Icon size={14} className="ce__surface-icon" />
                {t(item.labelKey)}
              </button>
            );
          })}
        </div>
      ) : null}

      {error ? <div className="ce__alert ce__alert--error">{error}</div> : null}
      {message ? <div className="ce__alert ce__alert--ok">{message}</div> : null}

      <div className="ce__layout">
        <aside className="ce__subnav" aria-label={t('content.aria.sections')}>
          {surface === 'shell' ? (
            <div className="ce__subnav-group">
              <p className="ce__subnav-title">{t('content.rolebar.title')}</p>
              <label className="ce__rolepick ce__rolepick--block">
                <span className={`ce__rolepick-dot${shellActive ? ' is-live' : ''}`} />
                <select
                  value={selectedRole}
                  onChange={(event) => switchRole(event.target.value as ShellPreviewRole)}
                  aria-label={t('content.aria.role')}
                >
                  {SHELL_PREVIEW_ROLES.map((item) => (
                    <option key={item} value={item}>{shellRoleLabel(item)}</option>
                  ))}
                </select>
              </label>
            </div>
          ) : null}

          <div className="ce__subnav-group">
            <p className="ce__subnav-title">{t('content.subnav.title')}</p>
            <nav className="ce__subnav-list" aria-label={t('content.aria.sections')}>
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    className={`ce__subnav-item${activeTab === tab.id ? ' is-active' : ''}`}
                    onClick={() => setActiveTab(tab.id)}
                    title={t(tab.descriptionKey)}
                  >
                    <Icon size={14} className="ce__subnav-icon" />
                    <span>{t(tab.labelKey)}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        <section className="ce__editor">

          <div className="ce__panel">
            <div className="ce__panel-head">
              <div>
                <p className="ce__eyebrow">{t('content.panel.editing')}</p>
                <h2>{t(active.labelKey)} · {surface === 'shell' ? shellRoleLabel(selectedRole) : t('content.surfaces.landing')}</h2>
                <p className="ce__panel-note">{t(active.descriptionKey)}</p>
              </div>
              <span>
                {t('content.panel.blocks', {
                  count: surface === 'shell'
                    ? active.keys.reduce((total, key) => total + shellFieldCount(key as keyof ShellContent, selectedRole), 0)
                    : active.keys.length,
                })}
              </span>
            </div>
            {active.keys.map((key, index) => (
              <details key={key} className="ce__section" open={index === 0}>
                <summary><span>{humanize(key, t)}</span><i>▾</i></summary>
                <div className="ce__section-body">
                  {surface === 'landing' ? (
                    <ContentField fieldKey={key} label="" value={landingDraft[key as keyof LandingContent] as JsonValue} onChange={(value) => updateLanding(key as keyof LandingContent, value)} />
                  ) : (
                    <ContentField
                      fieldKey={key}
                      label=""
                      value={shellFieldValue(shellStates[selectedRole].content, key as keyof ShellContent, selectedRole)}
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
              <span>{surface === 'shell' ? `${t(active.labelKey)} · ${shellRoleLabel(selectedRole)}` : t(active.labelKey)}</span>
              <div className="ce__device-toggle" role="group" aria-label={t('content.aria.preview_width')}>
                <button type="button" aria-label={t('content.aria.desktop')} aria-pressed={previewWide} className={previewWide ? 'ce__device--active' : ''} onClick={() => setPreviewWide(true)}><Monitor size={13} /></button>
                <button type="button" aria-label={t('content.aria.mobile')} aria-pressed={!previewWide} className={!previewWide ? 'ce__device--active' : ''} onClick={() => setPreviewWide(false)}><Smartphone size={13} /></button>
              </div>
            </div>
          </div>
          <div className={`ce__frame${previewWide ? '' : ' ce__frame--phone'}`}>
            <div className="ce__frame-bar">
              <span className="ce__dots"><i /><i /><i /></span>
              <span className="ce__frame-url">{surface === 'landing' ? 'xupply.app' : `app.xupply/${selectedRole}`}</span>
              <span className="ce__live">{t('content.preview.live_upper')}</span>
            </div>
            <div className="ce__frame-body">
              {surface === 'landing' ? <ContentPreview content={landingDraft} section={activeTab} /> : <AppLivePreview content={shellStates[selectedRole].content} role={selectedRole} />}
            </div>
          </div>
          <p className="ce__preview-note">{t(surface === 'landing' ? 'content.preview.note_landing' : 'content.preview.note_shell_role')}</p>
        </aside>
      </div>

      <div className="ce__actions" aria-label={t('content.aria.actions')}>
        <div className="ce__actions-copy">
          <p className="ce__actions-title">{t('content.actions.title')}</p>
          <p className="ce__actions-note">
            {surface === 'shell'
              ? t('content.actions.note_shell', { role: shellRoleLabel(selectedRole) })
              : t('content.actions.note_landing')}
          </p>
        </div>
        <div className="ce__actions-buttons">
          <button type="button" className="ce__btn ce__btn--save" disabled={saving} onClick={save}>{t(saving ? 'content.toolbar.saving' : 'content.toolbar.save')}</button>
          <button
            type="button"
            className={`ce__btn ${isPublished ? 'ce__btn--unpublish' : 'ce__btn--publish'}`}
            disabled={saving}
            onClick={toggle}
          >
            {t(isPublished ? 'content.toolbar.unpublish' : 'content.toolbar.publish')}
          </button>
          <button type="button" className="ce__btn ce__btn--restore" disabled={saving} onClick={restore}>{t('content.toolbar.restore')}</button>
        </div>
      </div>
    </div>
  );
}
