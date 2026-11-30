import { api } from '../api/client';
import { VerificationStatus } from '../types';
import i18n from '../i18n';

export const VERIFICATION_DOC_LABELS: Record<string, string> = {
  get rut() { return i18n.t('verification.docs.rut'); },
  get camara_comercio() { return i18n.t('verification.docs.camara_comercio'); },
  get cedula_representante() { return i18n.t('verification.docs.cedula_representante'); },
};

export const VERIFICATION_DOCS = ['rut', 'camara_comercio', 'cedula_representante'] as const;
export type VerificationDocType = (typeof VERIFICATION_DOCS)[number];

export const MAX_DOC_BYTES = 3 * 1024 * 1024;
export const ALLOWED_DOC_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];

export const VERIFICATION_STATUS_META: Record<
  VerificationStatus,
  { label: string; badge: string; dot: string; description: string }
> = {
  pendiente: {
    get label() { return i18n.t('verification.status.pendiente.label'); },
    badge: 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300',
    dot: 'bg-amber-500',
    get description() { return i18n.t('verification.status.pendiente.description'); },
  },
  subsanacion: {
    get label() { return i18n.t('verification.status.subsanacion.label'); },
    badge: 'bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300',
    dot: 'bg-sky-500',
    get description() { return i18n.t('verification.status.subsanacion.description'); },
  },
  verificado: {
    get label() { return i18n.t('verification.status.verificado.label'); },
    badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300',
    dot: 'bg-emerald-500',
    get description() { return i18n.t('verification.status.verificado.description'); },
  },
  rechazado: {
    get label() { return i18n.t('verification.status.rechazado.label'); },
    badge: 'bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300',
    dot: 'bg-rose-500',
    get description() { return i18n.t('verification.status.rechazado.description'); },
  },
};

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '—';
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Convierte un archivo a data URL base64 validando tipo y tamaño. */
export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!ALLOWED_DOC_TYPES.includes(file.type)) {
      reject(new Error(i18n.t('verification.errors.format')));
      return;
    }
    if (file.size > MAX_DOC_BYTES) {
      reject(new Error(i18n.t('verification.errors.size')));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(i18n.t('verification.errors.read')));
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.readAsDataURL(file);
  });
}

/**
 * Sube un documento al expediente usando el token del solicitante.
 * El endpoint público lo valida por tipo real (magic bytes) y tamaño.
 */
export async function uploadVerificationDocument(
  token: string,
  docType: VerificationDocType,
  file: File
): Promise<void> {
  const data = await fileToBase64(file);
  await api(`/verification/public/${token}/documents`, {
    method: 'POST',
    body: JSON.stringify({ doc_type: docType, file_name: file.name, data }),
  });
}
