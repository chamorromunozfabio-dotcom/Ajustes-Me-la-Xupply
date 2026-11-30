/**
 * Etiquetas del sistema que llegan desde la BD (roles y permisos base).
 *
 * La base de datos guarda estos textos en español y el backend los devuelve
 * tal cual. Aquí solo se traduce la representación visible: se mapa el
 * identificador técnico a una clave i18n y se conserva el valor original
 * cuando es un registro creado por el usuario (no uno de los base).
 *
 * No modifica ningún dato ni valor que se envía al backend.
 */
import i18n from '../i18n';

const ROLE_KEY_BY_NAME: Record<string, string> = {
  admin: 'role.admin',
  gerente: 'role.gerente',
  proveedor_admin: 'role.proveedor_admin',
  domiciliario: 'role.domiciliario',
  verificador: 'role.verificador',
  tecnico: 'role.tecnico',
};

const ROLE_KEY_BY_LABEL: Record<string, string> = {
  administrador: 'role.admin',
  gerente: 'role.gerente',
  'gerente restaurante': 'role.gerente',
  'proveedor admin': 'role.proveedor_admin',
  'proveedor mayorista': 'role.proveedor_admin',
  domiciliario: 'role.domiciliario',
  'domiciliario / conductor': 'role.domiciliario',
  verificador: 'role.verificador',
  tecnico: 'role.tecnico',
  'técnico': 'role.tecnico',
};

const ROLE_DESCRIPTION_KEY_BY_NAME: Record<string, string> = {
  admin: 'role_description.admin',
  gerente: 'role_description.gerente',
  proveedor_admin: 'role_description.proveedor_admin',
  domiciliario: 'role_description.domiciliario',
};

const MODULE_KEY_BY_NAME: Record<string, string> = {
  general: 'general',
  proveedor: 'proveedor',
  plataforma: 'plataforma',
  dashboard: 'dashboard',
  analytics: 'analytics',
  pedidos: 'pedidos',
  inventario: 'inventario',
  contabilidad: 'contabilidad',
  proveedores: 'proveedores',
  costeo: 'costeo',
  facturacion: 'facturacion',
  config: 'config',
};

/** Normaliza identificadores con `:` o espacios para usarlos como clave i18n. */
function i18nKeyPart(value: string): string {
  return value.trim().toLowerCase().replace(/[:\s]+/g, '_');
}

function translate(namespace: string, key: string, fallback: string): string {
  const value = i18n.t(`${namespace}:${key}`, { defaultValue: '' });
  return typeof value === 'string' && value ? value : fallback;
}

/** Nombre de rol para mostrar: identificadores base se traducen; otros se conservan. */
export function roleDisplayName(value?: string | null): string {
  const raw = (value ?? '').trim();
  if (!raw) return '';
  const key = ROLE_KEY_BY_NAME[raw.toLowerCase()] ?? ROLE_KEY_BY_LABEL[raw.toLowerCase()];
  return key ? translate('common', key, raw) : raw;
}

/** Descripción de un rol base; descripciones personalizadas se conservan. */
export function roleDescription(name?: string | null, fallback?: string | null): string {
  const key = name ? ROLE_DESCRIPTION_KEY_BY_NAME[name.toLowerCase()] : undefined;
  return key ? translate('common', key, fallback ?? '') : fallback ?? '';
}

/** Nombre legible de un permiso del sistema; permisos nuevos se conservan. */
export function permissionName(value?: string | null): string {
  const raw = (value ?? '').trim();
  if (!raw) return '';
  return translate('admin', `permission_labels.names.${i18nKeyPart(raw)}`, raw);
}

/** Descripción de un permiso del sistema; descripciones nuevas se conservan. */
export function permissionDescription(name?: string | null, fallback?: string | null): string {
  const raw = (name ?? '').trim();
  const key = raw ? `permission_labels.descriptions.${i18nKeyPart(raw)}` : '';
  return key ? translate('admin', key, fallback ?? '') : fallback ?? '';
}

/** Nombre del módulo agrupador de permisos, calculado en el backend. */
export function permissionModuleName(value?: string | null): string {
  const raw = (value ?? '').trim();
  if (!raw) return '';
  const key = MODULE_KEY_BY_NAME[raw.toLowerCase()];
  return key ? translate('admin', `permission_modules.${key}`, raw) : raw;
}
