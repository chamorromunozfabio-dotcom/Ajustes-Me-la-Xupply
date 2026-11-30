import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '../api/client';
import {
  getDefaultLandingContent,
  mergeLandingContent,
  type LandingContent,
} from './landingContent';

export const LANDING_CONTENT_SLUG = 'landing.content';

interface ContentRow {
  slug: string;
  body: unknown;
  is_active: boolean;
}

/**
 * Trae el bloque `landing.content` publicado por el Técnico.
 * Si no hay API, no hay fila o está desactivado, se quedan los defaults.
 * Los defaults se recalculan cuando cambia el idioma; el contenido publicado
 * (texto editable del CMS) se conserva tal cual.
 */
export function useLandingContent(): LandingContent {
  const { i18n } = useTranslation('ui');
  const language = i18n.resolvedLanguage ?? i18n.language;
  const [published, setPublished] = useState<Record<string, unknown> | null>(null);

  useEffect(() => {
    let alive = true;
    api<ContentRow[]>('/content')
      .then((rows) => {
        if (!alive || !Array.isArray(rows)) return;
        const row = rows.find((item) => item.slug === LANDING_CONTENT_SLUG && item.is_active);
        if (row?.body && typeof row.body === 'object') {
          setPublished(row.body as Record<string, unknown>);
        }
      })
      .catch(() => {
        // La landing sigue funcionando con el contenido por defecto.
      });
    return () => {
      alive = false;
    };
  }, []);

  return useMemo(
    () => (published ? mergeLandingContent(published) : getDefaultLandingContent()),
    [published, language]
  );
}
