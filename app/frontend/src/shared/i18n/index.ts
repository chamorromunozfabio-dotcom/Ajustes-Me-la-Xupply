import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import esCommon from './locales/es/common.json';
import enCommon from './locales/en/common.json';
import esCatalog from './locales/es/catalog.json';
import enCatalog from './locales/en/catalog.json';
import esOrders from './locales/es/orders.json';
import enOrders from './locales/en/orders.json';
import esCart from './locales/es/cart.json';
import enCart from './locales/en/cart.json';
import esDirectory from './locales/es/directory.json';
import enDirectory from './locales/en/directory.json';
import esInventory from './locales/es/inventory.json';
import enInventory from './locales/en/inventory.json';
import esRadar from './locales/es/radar.json';
import enRadar from './locales/en/radar.json';
import esFinance from './locales/es/finance.json';
import enFinance from './locales/en/finance.json';
import esDashboard from './locales/es/dashboard.json';
import enDashboard from './locales/en/dashboard.json';
import esAdmin from './locales/es/admin.json';
import enAdmin from './locales/en/admin.json';
import esIdentity from './locales/es/identity.json';
import enIdentity from './locales/en/identity.json';
import esDeliveries from './locales/es/deliveries.json';
import enDeliveries from './locales/en/deliveries.json';
import esUi from './locales/es/ui.json';
import enUi from './locales/en/ui.json';

export const SUPPORTED_LANGUAGES = ['es', 'en'] as const;
export type AppLanguage = (typeof SUPPORTED_LANGUAGES)[number];
export const LANGUAGE_STORAGE_KEY = 'xupply_lang';

function normalizeLanguage(value: string | null | undefined): AppLanguage {
  return value === 'en' ? 'en' : 'es';
}

export function getInitialLanguage(): AppLanguage {
  if (typeof window === 'undefined') return 'es';
  return normalizeLanguage(localStorage.getItem(LANGUAGE_STORAGE_KEY));
}

export function persistLanguage(lang: AppLanguage) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
  document.documentElement.lang = lang;
}

const initialLanguage = getInitialLanguage();

void i18n.use(initReactI18next).init({
  resources: {
    es: {
      common: esCommon,
      catalog: esCatalog,
      orders: esOrders,
      cart: esCart,
      directory: esDirectory,
      inventory: esInventory,
      radar: esRadar,
      finance: esFinance,
      dashboard: esDashboard,
      admin: esAdmin,
      identity: esIdentity,
      deliveries: esDeliveries,
      ui: esUi,
    },
    en: {
      common: enCommon,
      catalog: enCatalog,
      orders: enOrders,
      cart: enCart,
      directory: enDirectory,
      inventory: enInventory,
      radar: enRadar,
      finance: enFinance,
      dashboard: enDashboard,
      admin: enAdmin,
      identity: enIdentity,
      deliveries: enDeliveries,
      ui: enUi,
    },
  },
  lng: initialLanguage,
  fallbackLng: 'es',
  supportedLngs: [...SUPPORTED_LANGUAGES],
  defaultNS: 'common',
  ns: ['common', 'catalog', 'orders', 'cart', 'directory', 'inventory', 'radar', 'finance', 'dashboard', 'admin', 'identity', 'deliveries', 'ui'],
  interpolation: { escapeValue: false },
  returnNull: false,
});

if (typeof document !== 'undefined') {
  document.documentElement.lang = initialLanguage;
}

i18n.on('languageChanged', (lng) => {
  persistLanguage(normalizeLanguage(lng));
});

export default i18n;
