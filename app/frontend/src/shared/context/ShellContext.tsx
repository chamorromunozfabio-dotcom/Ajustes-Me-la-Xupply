import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '../api/client';
import { useAuth } from './AuthContext';
import {
  getDefaultShellContent,
  resolveShellContentForRole,
  SHELL_CONTENT_SLUG,
  type ShellContent,
} from '../lib/shellContent';

const ShellContext = createContext<ShellContent>(getDefaultShellContent());

interface ContentRow {
  slug: string;
  body: unknown;
  is_active: boolean;
}

function hexToChannels(hex: string): string | null {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return `${r} ${g} ${b}`;
}

function hexToRgb(hex: string): string | null {
  const c = hexToChannels(hex);
  return c ? c.replace(/ /g, ', ') : null;
}

function applyShellAppearance(content: ShellContent) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const a = content.appearance;
  const set = (name: string, value: string) => root.style.setProperty(name, value);
  set('--shell-primary', a.primaryColor);
  set('--shell-primary-dark', a.primaryDarkColor);
  set('--shell-primary-light', a.primaryLightColor);
  set('--shell-accent', a.accentColor);
  set('--shell-header-from', a.headerFrom);
  set('--shell-header-via', a.headerVia);
  set('--shell-header-to', a.headerTo);
  set('--shell-header-text', a.headerTextColor);
  set('--shell-page-bg-light', a.pageBackgroundLight);
  set('--shell-page-bg-dark', a.pageBackgroundDark);
  set('--shell-page-text', a.pageTextColor);

  const channels = hexToChannels(a.primaryColor);
  if (channels) set('--shell-primary-channels', channels);
  const dark = hexToChannels(a.primaryDarkColor);
  if (dark) set('--shell-primary-dark-channels', dark);
  const light = hexToChannels(a.primaryLightColor);
  if (light) set('--shell-primary-light-channels', light);
  const accent = hexToChannels(a.accentColor);
  if (accent) set('--shell-accent-channels', accent);
  const rgb = hexToRgb(a.primaryColor);
  if (rgb) set('--shell-primary-rgb', rgb);
}

/** Carga una sola vez el bloque `ui.shell` y resuelve la vista del rol activo. */
export function ShellProvider({ children }: { children: ReactNode }) {
  const { i18n } = useTranslation('ui');
  const { user } = useAuth();
  const language = i18n.resolvedLanguage ?? i18n.language;
  const role = user?.role ?? null;
  const [published, setPublished] = useState<{ body: unknown; is_active: boolean } | null>(null);
  const [previewBody, setPreviewBody] = useState<unknown | null>(null);

  useEffect(() => {
    const isPreviewWindow = typeof window !== 'undefined' && (window.parent !== window || window.location.pathname.startsWith('/__preview/'));
    if (!isPreviewWindow) return;
    const handler = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data as { type?: string; content?: unknown } | null;
      if (!data || data.type !== 'xupply:preview-shell') return;
      setPreviewBody(data.content ?? null);
    };
    window.addEventListener('message', handler);
    try {
      window.parent.postMessage({ type: 'xupply:preview-ready' }, window.location.origin);
    } catch {}
    return () => window.removeEventListener('message', handler);
  }, []);

  useEffect(() => {
    let alive = true;
    api<ContentRow[]>('/content')
      .then((rows) => {
        if (!alive || !Array.isArray(rows)) return;
        const row = rows.find((item) => item.slug === SHELL_CONTENT_SLUG && item.is_active);
        setPublished(row ? { body: row.body ?? null, is_active: row.is_active } : null);
      })
      .catch(() => {
        // Sin API o sin fila: se mantiene la interfaz original.
      });
    return () => {
      alive = false;
    };
  }, []);

  // Vista previa en vivo: el editor envía el borrador por postMessage.
  const content = useMemo(() => {
    if (previewBody) {
      return resolveShellContentForRole(previewBody, role, true);
    }
    return published
      ? resolveShellContentForRole(published.body, role, published.is_active)
      : getDefaultShellContent();
  }, [previewBody, published, role, language]);

  useEffect(() => {
    applyShellAppearance(content);
  }, [content]);

  return <ShellContext.Provider value={content}>{children}</ShellContext.Provider>;
}

export function useShellContent(): ShellContent {
  return useContext(ShellContext);
}
