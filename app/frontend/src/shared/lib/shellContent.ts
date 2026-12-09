/**
 * Contenido editable del "shell" de la aplicación.
 *
 * Se publica en `site_content` con slug `ui.shell`. El formato actual guarda
 * una configuración completa por rol de negocio (todo por rol) y cada rol se
 * publica de forma independiente. El formato anterior (un solo objeto global)
 * se sigue leyendo como respaldo para compatibilidad.
 *
 * Los campos son seguros por diseño: texto React (escapado), colores hex,
 * URLs http(s) o rutas internas y booleanos. Nunca HTML ni JavaScript.
 */

import i18n from '../i18n';
import {
  isExternalHttpUrl,
  safeBoolean,
  safeHexColor,
  safeLinkValue,
  safeText,
} from './safeValues';

export const SHELL_CONTENT_SLUG = 'ui.shell';

export const SHELL_PREVIEW_ROLES = [
  'admin',
  'gerente',
  'proveedor_admin',
  'domiciliario',
  'verificador',
] as const;

export type ShellPreviewRole = (typeof SHELL_PREVIEW_ROLES)[number];

export interface ShellBrand {
  productName: string;
  tagline: string;
  logoImageUrl: string;
  showMark: boolean;
  showWordmark: boolean;
}

export interface ShellAppearance {
  primaryColor: string;
  primaryDarkColor: string;
  primaryLightColor: string;
  accentColor: string;
  headerFrom: string;
  headerVia: string;
  headerTo: string;
  headerTextColor: string;
  pageBackgroundLight: string;
  pageBackgroundDark: string;
  pageTextColor: string;
}

export interface ShellLabels {
  home: string;
  market: string;
  management: string;
  sales: string;
  catalog: string;
  orders: string;
  assignedOrder: string;
  cart: string;
  menu: string;
  logout: string;
  activity: string;
  panel: string;
  users: string;
  roles: string;
  permissions: string;
  audit: string;
  stores: string;
  directory: string;
  clients: string;
  myCatalog: string;
  myRoute: string;
  dashboard: string;
  radar: string;
  verifications: string;
  adminTagline: string;
  verifierTagline: string;
  supplierTagline: string;
  driverTagline: string;
  restaurantTagline: string;
}

export interface ShellVisibility {
  showTopNav: boolean;
  showBottomNav: boolean;
  showCart: boolean;
  showLanguage: boolean;
  showTheme: boolean;
  showNotifications: boolean;
  showBrandTagline: boolean;
  showUserChip: boolean;
  showLogout: boolean;
}

export interface ShellNotice {
  enabled: boolean;
  text: string;
  linkLabel: string;
  linkUrl: string;
}

export interface ShellContent {
  brand: ShellBrand;
  appearance: ShellAppearance;
  labels: ShellLabels;
  visibility: ShellVisibility;
  notice: ShellNotice;
}

export interface ShellRoleState {
  is_active: boolean;
  content: ShellContent;
  updated_at?: string | null;
}

export type ShellRoleStates = Record<ShellPreviewRole, ShellRoleState>;

export interface ShellByRoleContent {
  version: 2;
  roles: Partial<Record<ShellPreviewRole, Partial<ShellRoleState>>>;
}

export function isShellPreviewRole(value: unknown): value is ShellPreviewRole {
  return typeof value === 'string' && (SHELL_PREVIEW_ROLES as readonly string[]).includes(value);
}

const DEFAULT_APPEARANCE: ShellAppearance = {
  primaryColor: '#148F7C',
  primaryDarkColor: '#0E7567',
  primaryLightColor: '#6ED7C6',
  accentColor: '#2DB88F',
  headerFrom: '#0C6A5D',
  headerVia: '#148F7C',
  headerTo: '#107A6B',
  headerTextColor: '#FFFFFF',
  pageBackgroundLight: '#FFFFFF',
  pageBackgroundDark: '#0B1413',
  pageTextColor: '#1E2B2A',
};

export const ROLE_DEFAULT_APPEARANCE: Record<ShellPreviewRole, ShellAppearance> = {
  gerente: { ...DEFAULT_APPEARANCE },
  proveedor_admin: {
    ...DEFAULT_APPEARANCE,
    primaryColor: '#2E9B6F',
    primaryDarkColor: '#237D59',
    primaryLightColor: '#86D9B4',
    accentColor: '#4FCB8F',
    headerFrom: '#1F7A5A',
    headerVia: '#2E9B6F',
    headerTo: '#26865F',
  },
  domiciliario: {
    ...DEFAULT_APPEARANCE,
    primaryColor: '#1F8FA3',
    primaryDarkColor: '#187487',
    primaryLightColor: '#7DD3E2',
    accentColor: '#4CC9B8',
    headerFrom: '#166F80',
    headerVia: '#1F8FA3',
    headerTo: '#1A7F92',
  },
  admin: {
    ...DEFAULT_APPEARANCE,
    primaryColor: '#3F7F8C',
    primaryDarkColor: '#336A75',
    primaryLightColor: '#8FC3CC',
    accentColor: '#6FB7A8',
    headerFrom: '#2D616C',
    headerVia: '#3F7F8C',
    headerTo: '#356E79',
  },
  verificador: {
    ...DEFAULT_APPEARANCE,
    primaryColor: '#5B8C72',
    primaryDarkColor: '#48745D',
    primaryLightColor: '#A8D0B8',
    accentColor: '#7DBA97',
    headerFrom: '#446E58',
    headerVia: '#5B8C72',
    headerTo: '#4F7F66',
  },
};

export const DEFAULT_SHELL_CONTENT: ShellContent = {
  brand: {
    productName: 'Xupply',
    tagline: '',
    logoImageUrl: '',
    showMark: true,
    showWordmark: true,
  },
  appearance: { ...DEFAULT_APPEARANCE },
  labels: {
    home: '',
    market: '',
    management: '',
    sales: '',
    catalog: '',
    orders: '',
    assignedOrder: '',
    cart: '',
    menu: '',
    logout: '',
    activity: '',
    panel: '',
    users: '',
    roles: '',
    permissions: '',
    audit: '',
    stores: '',
    directory: '',
    clients: '',
    myCatalog: '',
    myRoute: '',
    dashboard: '',
    radar: '',
    verifications: '',
    adminTagline: '',
    verifierTagline: '',
    supplierTagline: '',
    driverTagline: '',
    restaurantTagline: '',
  },
  visibility: {
    showTopNav: true,
    showBottomNav: true,
    showCart: true,
    showLanguage: true,
    showTheme: true,
    showNotifications: true,
    showBrandTagline: true,
    showUserChip: true,
    showLogout: true,
  },
  notice: {
    enabled: false,
    text: '',
    linkLabel: i18n.t('ui:shell.notice.linkLabel'),
    linkUrl: '',
  },
};

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

let cachedShellLanguage: string | undefined;
let cachedShellDefaults: ShellContent | undefined;

/**
 * Defaults del shell con `notice.linkLabel` traducido al idioma activo.
 * El resto de DEFAULT_SHELL_CONTENT no depende del idioma.
 */
export function getDefaultShellContent(role?: ShellPreviewRole | string | null): ShellContent {
  const language = i18n.resolvedLanguage ?? i18n.language;
  if (!cachedShellDefaults || cachedShellLanguage !== language) {
    cachedShellLanguage = language;
    cachedShellDefaults = {
      ...DEFAULT_SHELL_CONTENT,
      notice: {
        ...DEFAULT_SHELL_CONTENT.notice,
        linkLabel: i18n.t('ui:shell.notice.linkLabel'),
      },
    };
  }
  const base = cachedShellDefaults;
  if (isShellPreviewRole(role)) {
    return { ...base, appearance: { ...ROLE_DEFAULT_APPEARANCE[role] } };
  }
  return base;
}

/** Etiqueta publicada, o el texto actual de i18n si el técnico la dejó vacía. */
export function shellLabel(
  content: ShellContent,
  key: keyof ShellLabels,
  fallback: string
): string {
  return safeText(content.labels?.[key], '', 80) || fallback;
}

/** Fusiona con defaults y descarta cualquier valor peligroso o malformado. */
export function mergeShellContent(input: unknown): ShellContent {
  const raw = asRecord(input);
  const brand = asRecord(raw.brand);
  const appearance = asRecord(raw.appearance);
  const labels = asRecord(raw.labels);
  const visibility = asRecord(raw.visibility);
  const notice = asRecord(raw.notice);
  const defaults = getDefaultShellContent();

  const mergedLabels = { ...defaults.labels } as Record<string, string>;
  (Object.keys(defaults.labels) as (keyof ShellLabels)[]).forEach((key) => {
    mergedLabels[key] = safeText(labels[key], '', 80);
  });

  return {
    brand: {
      productName: safeText(brand.productName, defaults.brand.productName, 60),
      tagline: safeText(brand.tagline, '', 120),
      logoImageUrl: isExternalHttpUrl(brand.logoImageUrl)
        ? (brand.logoImageUrl as string).trim().slice(0, 500)
        : '',
      showMark: safeBoolean(brand.showMark, defaults.brand.showMark),
      showWordmark: safeBoolean(brand.showWordmark, defaults.brand.showWordmark),
    },
    appearance: {
      primaryColor: safeHexColor(appearance.primaryColor, defaults.appearance.primaryColor),
      primaryDarkColor: safeHexColor(appearance.primaryDarkColor, defaults.appearance.primaryDarkColor),
      primaryLightColor: safeHexColor(appearance.primaryLightColor, defaults.appearance.primaryLightColor),
      accentColor: safeHexColor(appearance.accentColor, defaults.appearance.accentColor),
      headerFrom: safeHexColor(appearance.headerFrom, defaults.appearance.headerFrom),
      headerVia: safeHexColor(appearance.headerVia, defaults.appearance.headerVia),
      headerTo: safeHexColor(appearance.headerTo, defaults.appearance.headerTo),
      headerTextColor: safeHexColor(appearance.headerTextColor, defaults.appearance.headerTextColor),
      pageBackgroundLight: safeHexColor(appearance.pageBackgroundLight, defaults.appearance.pageBackgroundLight),
      pageBackgroundDark: safeHexColor(appearance.pageBackgroundDark, defaults.appearance.pageBackgroundDark),
      pageTextColor: safeHexColor(appearance.pageTextColor, defaults.appearance.pageTextColor),
    },
    labels: mergedLabels as unknown as ShellLabels,
    visibility: {
      showTopNav: safeBoolean(visibility.showTopNav, defaults.visibility.showTopNav),
      showBottomNav: safeBoolean(visibility.showBottomNav, defaults.visibility.showBottomNav),
      showCart: safeBoolean(visibility.showCart, defaults.visibility.showCart),
      showLanguage: safeBoolean(visibility.showLanguage, defaults.visibility.showLanguage),
      showTheme: safeBoolean(visibility.showTheme, defaults.visibility.showTheme),
      showNotifications: safeBoolean(visibility.showNotifications, defaults.visibility.showNotifications),
      showBrandTagline: safeBoolean(visibility.showBrandTagline, defaults.visibility.showBrandTagline),
      showUserChip: safeBoolean(visibility.showUserChip, defaults.visibility.showUserChip),
      showLogout: safeBoolean(visibility.showLogout, defaults.visibility.showLogout),
    },
    notice: {
      enabled: safeBoolean(notice.enabled, defaults.notice.enabled),
      text: safeText(notice.text, '', 200),
      linkLabel: safeText(notice.linkLabel, defaults.notice.linkLabel, 40),
      linkUrl: safeLinkValue(notice.linkUrl),
    },
  };
}

function mergeRoleState(
  input: unknown,
  fallback: ShellRoleState,
  forceActive?: boolean
): ShellRoleState {
  const raw = asRecord(input);
  const hasNestedContent = raw.content && typeof raw.content === 'object' && !Array.isArray(raw.content);
  const contentSource = hasNestedContent ? raw.content : input;
  const updatedAt = typeof raw.updated_at === 'string' ? raw.updated_at : fallback.updated_at ?? null;
  return {
    is_active: typeof forceActive === 'boolean' ? forceActive : safeBoolean(raw.is_active, fallback.is_active),
    content: mergeShellContent(contentSource ?? fallback.content),
    updated_at: updatedAt,
  };
}

/** Lee el body guardado (nuevo por rol o legado global) y entrega estados por rol. */
export function mergeShellRoleStates(input: unknown, legacyIsActive = true): ShellRoleStates {
  const raw = asRecord(input);
  const roles = asRecord(raw.roles);
  const isByRole = raw.version === 2 && Object.keys(roles).length > 0;
  const legacyState: ShellRoleState = {
    is_active: legacyIsActive,
    content: mergeShellContent(input),
    updated_at: null,
  };

  const result = {} as ShellRoleStates;
  for (const role of SHELL_PREVIEW_ROLES) {
    if (isByRole && role in roles) {
      result[role] = mergeRoleState(roles[role], legacyState);
    } else {
      // Compatibilidad: el contenido global anterior se usa como base de cada rol.
      result[role] = { ...legacyState, content: mergeShellContent(input) };
    }
  }
  return result;
}

export function getDefaultShellRoleStates(): ShellRoleStates {
  const result = {} as ShellRoleStates;
  for (const role of SHELL_PREVIEW_ROLES) {
    result[role] = { is_active: true, content: getDefaultShellContent(role), updated_at: null };
  }
  return result;
}

export function buildShellByRoleBody(states: ShellRoleStates): ShellByRoleContent {
  const roles = {} as ShellByRoleContent['roles'];
  for (const role of SHELL_PREVIEW_ROLES) {
    const state = states[role];
    roles[role] = {
      is_active: !!state?.is_active,
      content: mergeShellContent(state?.content),
      updated_at: state?.updated_at ?? null,
    };
  }
  return { version: 2, roles };
}

export function resolveShellContentForRole(
  input: unknown,
  role: string | null | undefined,
  legacyIsActive = true
): ShellContent {
  const raw = asRecord(input);
  const roles = asRecord(raw.roles);
  const isByRole = raw.version === 2 && Object.keys(roles).length > 0;

  if (isByRole) {
    // Cada rol es independiente: si el suyo no est? publicado, se ven los defaults de su rol.
    const states = mergeShellRoleStates(input, legacyIsActive);
    if (isShellPreviewRole(role) && states[role].is_active) return states[role].content;
    return getDefaultShellContent(role);
  }

  // Formato anterior: un ?nico bloque global para cualquier rol.
  return legacyIsActive && input ? mergeShellContent(input) : getDefaultShellContent(role);
}

export function shellRoleLabel(role: ShellPreviewRole): string {
  const key = `role.${role}`;
  const value = i18n.t(`common:${key}`);
  return typeof value === 'string' && value !== key ? value : role;
}
