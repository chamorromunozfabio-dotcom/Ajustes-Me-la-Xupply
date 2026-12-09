export const DOCUMENT_TYPES = ['CC', 'CE', 'PPT', 'PASAPORTE', 'TI', 'NIT'] as const;
export type DocumentType = (typeof DOCUMENT_TYPES)[number];

const DOC_RULES: Record<DocumentType, { numericOnly: boolean; min: number; max: number; pattern: RegExp; hint: string }> = {
  CC: {
    numericOnly: true,
    min: 6,
    max: 10,
    pattern: /^\d{6,10}$/,
    hint: 'La cédula de ciudadanía debe tener entre 6 y 10 dígitos',
  },
  TI: {
    numericOnly: true,
    min: 10,
    max: 11,
    pattern: /^\d{10,11}$/,
    hint: 'La tarjeta de identidad debe tener entre 10 y 11 dígitos',
  },
  CE: {
    numericOnly: false,
    min: 6,
    max: 12,
    pattern: /^[A-Z0-9]{6,12}$/,
    hint: 'La cédula de extranjería debe tener entre 6 y 12 caracteres alfanuméricos',
  },
  PPT: {
    numericOnly: false,
    min: 6,
    max: 15,
    pattern: /^[A-Z0-9]{6,15}$/,
    hint: 'El PPT debe tener entre 6 y 15 caracteres alfanuméricos',
  },
  PASAPORTE: {
    numericOnly: false,
    min: 6,
    max: 15,
    pattern: /^[A-Z0-9]{6,15}$/,
    hint: 'El pasaporte debe tener entre 6 y 15 caracteres alfanuméricos',
  },
  NIT: {
    numericOnly: false,
    min: 8,
    max: 12,
    pattern: /^\d{8,10}(-\d)?$/,
    hint: 'El NIT debe tener entre 8 y 10 dígitos (opcional dígito de verificación)',
  },
};

export function isDocumentType(value: unknown): value is DocumentType {
  return typeof value === 'string' && (DOCUMENT_TYPES as readonly string[]).includes(value.trim().toUpperCase());
}

export function validateDocument(
  rawType: unknown,
  rawNumber: unknown
): { ok: boolean; type?: DocumentType; normalized?: string; reason?: string } {
  const typeStr = String(rawType ?? '').trim().toUpperCase();
  if (!isDocumentType(typeStr)) {
    return { ok: false, reason: 'Tipo de documento no válido (usa CC, CE, PPT, PASAPORTE, TI o NIT)' };
  }
  const rule = DOC_RULES[typeStr];
  let normalized = String(rawNumber ?? '').trim().toUpperCase();

  if (rule.numericOnly) {
    normalized = normalized.replace(/[.\s-]/g, '');
  } else if (typeStr === 'NIT') {
    normalized = normalized.replace(/[.\s]/g, '');
  } else {
    normalized = normalized.replace(/[\s-]/g, '');
  }

  if (!normalized || !rule.pattern.test(normalized)) {
    return { ok: false, reason: rule.hint };
  }

  return { ok: true, type: typeStr, normalized };
}
