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
import {
  getDefaultShellContent,
  mergeShellContent,
  SHELL_CONTENT_SLUG,
  type ShellContent,
} from '../lib/shellContent';

const ShellContext = createContext<ShellContent>(getDefaultShellContent());

interface ContentRow {
  slug: string;
  body: unknown;
  is_active: boolean;
}

/** Carga una sola vez el bloque `ui.shell` publicado por el Técnico. */
export function ShellProvider({ children }: { children: ReactNode }) {
  const { i18n } = useTranslation('ui');
  const language = i18n.resolvedLanguage ?? i18n.language;
  const [published, setPublished] = useState<unknown>(null);

  useEffect(() => {
    let alive = true;
    api<ContentRow[]>('/content')
      .then((rows) => {
        if (!alive || !Array.isArray(rows)) return;
        const row = rows.find((item) => item.slug === SHELL_CONTENT_SLUG && item.is_active);
        setPublished(row?.body ?? null);
      })
      .catch(() => {
        // Sin API o sin fila: se mantiene la interfaz original.
      });
    return () => {
      alive = false;
    };
  }, []);

  // El label del aviso por defecto depende del idioma: se recalcula al cambiarlo.
  const content = useMemo(
    () => (published ? mergeShellContent(published) : getDefaultShellContent()),
    [published, language]
  );

  return <ShellContext.Provider value={content}>{children}</ShellContext.Provider>;
}

export function useShellContent(): ShellContent {
  return useContext(ShellContext);
}
