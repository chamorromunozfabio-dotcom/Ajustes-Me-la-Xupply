import type { KeyboardEvent } from 'react';

export const DOCUMENT_TYPES = ['CC', 'CE', 'PPT', 'PASAPORTE', 'TI', 'NIT'] as const;
export type DocumentType = (typeof DOCUMENT_TYPES)[number];

export interface DocumentRule {
  numericOnly: boolean;
  allowDash?: boolean;
  inputMode: 'numeric' | 'text';
  min: number;
  max: number;
  maxLength: number;
  pattern: RegExp;
  errorKey: string;
  hintKey: string;
}

export const DOCUMENT_RULES: Record<DocumentType, DocumentRule> = {
  CC: {
    numericOnly: true,
    inputMode: 'numeric',
    min: 6,
    max: 10,
    maxLength: 10,
    pattern: /^\d{6,10}$/,
    errorKey: 'register.validation.doc.cc',
    hintKey: 'register.validation.doc_hint.cc',
  },
  TI: {
    numericOnly: true,
    inputMode: 'numeric',
    min: 10,
    max: 11,
    maxLength: 11,
    pattern: /^\d{10,11}$/,
    errorKey: 'register.validation.doc.ti',
    hintKey: 'register.validation.doc_hint.ti',
  },
  CE: {
    numericOnly: false,
    inputMode: 'text',
    min: 6,
    max: 12,
    maxLength: 12,
    pattern: /^[A-Z0-9]{6,12}$/,
    errorKey: 'register.validation.doc.ce',
    hintKey: 'register.validation.doc_hint.ce',
  },
  PPT: {
    numericOnly: false,
    inputMode: 'text',
    min: 6,
    max: 15,
    maxLength: 15,
    pattern: /^[A-Z0-9]{6,15}$/,
    errorKey: 'register.validation.doc.ppt',
    hintKey: 'register.validation.doc_hint.ppt',
  },
  PASAPORTE: {
    numericOnly: false,
    inputMode: 'text',
    min: 6,
    max: 15,
    maxLength: 15,
    pattern: /^[A-Z0-9]{6,15}$/,
    errorKey: 'register.validation.doc.pasaporte',
    hintKey: 'register.validation.doc_hint.pasaporte',
  },
  NIT: {
    numericOnly: false,
    allowDash: true,
    inputMode: 'text',
    min: 8,
    max: 12,
    maxLength: 12,
    pattern: /^\d{8,10}(-\d)?$/,
    errorKey: 'register.validation.doc.nit',
    hintKey: 'register.validation.doc_hint.nit',
  },
};

function isControlKey(e: KeyboardEvent<HTMLInputElement>): boolean {
  if (e.ctrlKey || e.metaKey || e.altKey) return true;
  return (
    e.key.length > 1 ||
    ['Backspace', 'Delete', 'Tab', 'Escape', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(
      e.key
    )
  );
}

/** Capa 1: bloquea caracteres no permitidos antes de que aparezcan en el input. */
export function handleDocumentKeyDown(type: DocumentType, e: KeyboardEvent<HTMLInputElement>): void {
  if (isControlKey(e)) return;
  const rule = DOCUMENT_RULES[type];
  if (rule.numericOnly) {
    if (!/^\d$/.test(e.key)) e.preventDefault();
    return;
  }
  if (rule.allowDash) {
    if (!/^[\d-]$/.test(e.key)) e.preventDefault();
    return;
  }
  if (!/^[a-zA-Z0-9]$/.test(e.key)) e.preventDefault();
}

export function handleDigitsOnlyKeyDown(e: KeyboardEvent<HTMLInputElement>): void {
  if (isControlKey(e)) return;
  if (!/^\d$/.test(e.key)) e.preventDefault();
}

export function handleNitKeyDown(e: KeyboardEvent<HTMLInputElement>): void {
  if (isControlKey(e)) return;
  if (!/^[\d-]$/.test(e.key)) e.preventDefault();
}

export function handleUsernameKeyDown(e: KeyboardEvent<HTMLInputElement>): void {
  if (isControlKey(e)) return;
  if (!/^[a-zA-Z0-9._-]$/.test(e.key)) e.preventDefault();
}

export function handleNoSpacesKeyDown(e: KeyboardEvent<HTMLInputElement>): void {
  if (isControlKey(e)) return;
  if (e.key === ' ') e.preventDefault();
}

/** Capa 2: limpia y normaliza el valor al escribir o pegar. */
export function sanitizeDocumentInput(type: DocumentType, raw: string): string {
  const rule = DOCUMENT_RULES[type];
  let cleaned = raw.trimStart().toUpperCase();
  if (rule.numericOnly) {
    cleaned = cleaned.replace(/\D/g, '');
  } else if (rule.allowDash) {
    cleaned = cleaned.replace(/[^\d-]/g, '');
  } else {
    cleaned = cleaned.replace(/[^A-Z0-9]/g, '');
  }
  return cleaned.slice(0, rule.maxLength);
}

export function sanitizeDigits(raw: string, maxLength = 15): string {
  return raw.replace(/\D/g, '').slice(0, maxLength);
}

export function sanitizeUsername(raw: string): string {
  return raw.trimStart().toLowerCase().replace(/[^a-z0-9._-]/g, '').slice(0, 40);
}

export function sanitizeNit(raw: string): string {
  return raw.replace(/[^\d-]/g, '').slice(0, 15);
}

/** Capa 3: valida el documento según el tipo seleccionado y devuelve la clave i18n del error (o '' si es válido). */
export function validateDocumentNumber(type: DocumentType, raw: string): string {
  const rule = DOCUMENT_RULES[type];
  const normalized = sanitizeDocumentInput(type, raw).trim();
  if (!normalized || !rule.pattern.test(normalized)) {
    return rule.errorKey;
  }
  return '';
}
