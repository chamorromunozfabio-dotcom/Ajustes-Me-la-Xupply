/**
 * Contenido editable de la landing.
 *
 * Es el único bloque que consume el mini-CMS (`site_content`, slug
 * `landing.content`). Los componentes de la landing leen de aquí y el panel
 * del rol Técnico edita exactamente este mismo objeto, por lo que no hay
 * textos duplicados entre el editor y la página pública.
 *
 * Si no hay contenido publicado (o falla la API) se usa este objeto tal cual:
 * la landing nunca queda vacía. Los textos por defecto viven en el namespace
 * `ui` (claves `landing.*`); el CMS puede sobrescribir cualquiera de ellos.
 */

import i18n from '../i18n';

// Los valores por defecto se resuelven con el singleton para que también
// puedan usarse fuera de un componente React (editor de contenido, merges...).
const t = (key: string): string => i18n.t(`ui:${key}`);

export interface SimulatorProduct {
  id: number;
  name: string;
  unit: string;
  price: number;
  supplier: string;
  fefoDiscount: number;
  defaultQty?: number;
}

export interface DeliveryStatus {
  id: string;
  label: string;
  time: string;
  desc: string;
  speed: string;
  eta: string;
}

export interface LandingRole {
  key: string;
  name: string;
  summary: string;
  highlights: string[];
  mockupData: {
    title: string;
    metrics: { label: string; val: string }[];
    actionText: string;
  };
}

export interface LandingBanner {
  label: string;
  title: string;
  body: string;
  image_url: string;
  link_url: string;
}

export interface LandingNewsItem {
  title: string;
  summary: string;
  date: string;
  image_url: string;
  link_url: string;
}

/** Apariencia editable de la landing (fondo, colores y animaciones). */
export interface LandingAppearance {
  backgroundType: 'gradient' | 'solid' | 'image';
  backgroundColor: string;
  backgroundImageUrl: string;
  backgroundOverlayColor: string;
  backgroundOverlay: number;
  brandColor: string;
  brandDarkColor: string;
  brandLightColor: string;
  accentColor: string;
  textColor: string;
  mutedTextColor: string;
  auroraEnabled: boolean;
  auroraColors: string[];
  auroraOpacity: number;
  auroraSpeed: number;
  particlesEnabled: boolean;
  particleColor: string;
  particleOpacity: number;
  particleCount: number;
}

export interface LandingContent {
  appearance: LandingAppearance;
  nav: {
    features: string;
    simulator: string;
    roles: string;
    howItWorks: string;
    benefits: string;
    login: string;
    register: string;
  };
  hero: {
    title: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    subtext: string;
    mapTitle: string;
    velLabel: string;
    etaLabel: string;
    mapAriaLabel: string;
    mapLabels: { warehouse: string; restaurant: string; viaduct: string };
    simulateCta: string;
    completeCta: string;
  };
  marquee: { chips: string[] };
  stats: { items: { value: string; label: string }[] };
  features: {
    title: string;
    subtitle: string;
    items: { title: string; description: string }[];
  };
  simulator: {
    title: string;
    subtitle: string;
    typeLabel: string;
    ingredientsLabel: string;
    types: { key: string; label: string }[];
    productsByType: Record<string, SimulatorProduct[]>;
    receipt: {
      title: string;
      stamp: string;
      issuer: string;
      buyer: string;
      date: string;
      subtotal: string;
      savings: string;
      taxes: string;
      total: string;
      cufeLabel: string;
      submit: string;
      success: string;
      decreaseLabel: string;
      increaseLabel: string;
    };
  };
  roles: {
    title: string;
    subtitle: string;
    ctaPrefix: string;
    actionLabel: string;
    data: LandingRole[];
  };
  steps: {
    title: string;
    subtitle: string;
    items: { number: string; title: string; description: string }[];
  };
  comparison: {
    title: string;
    subtitle: string;
    headers: { aspect: string; traditional: string; xupply: string };
    rows: { aspect: string; traditional: string; xupply: string }[];
    scrollHint: string;
  };
  testimonials: {
    title: string;
    items: { quote: string; author: string; role: string }[];
  };
  cta: {
    titleLead: string;
    titleHighlight: string;
    subtitle: string;
    register: string;
    download: string;
  };
  footer: {
    copyright: string;
    creditsBefore: string;
    authorOne: string;
    creditsBetween: string;
    authorTwo: string;
    contactLabel: string;
    contactEmail: string;
    location: string;
    links: { features: string; simulator: string; roles: string; login: string; register: string };
  };
  banners: { items: LandingBanner[] };
  news: {
    title: string;
    subtitle: string;
    items: LandingNewsItem[];
  };
  statuses: DeliveryStatus[];
  words: string[];
}

export const DEFAULT_LANDING_APPEARANCE: LandingAppearance = {
  backgroundType: 'gradient',
  backgroundColor: '#0B1614',
  backgroundImageUrl: '',
  backgroundOverlayColor: '#0B1614',
  backgroundOverlay: 72,
  brandColor: '#148F7C',
  brandDarkColor: '#0E7567',
  brandLightColor: '#6ED7C6',
  accentColor: '#2DB88F',
  textColor: '#F4FBF9',
  mutedTextColor: '#A8C7C1',
  auroraEnabled: true,
  auroraColors: ['#148F7C', '#2DB88F', '#0E7567'],
  auroraOpacity: 18,
  auroraSpeed: 22,
  particlesEnabled: true,
  particleColor: '#6ED7C6',
  particleOpacity: 45,
  particleCount: 65,
};

/**
 * Los textos por defecto se construyen con el idioma activo. Se recalculan al
 * cambiar de idioma para que la landing no conserve el idioma anterior.
 */
function buildDefaultLandingContent(): LandingContent {
const productsByType: Record<string, SimulatorProduct[]> = {
  burger: [
    { id: 101, name: t('simulator.products.burger.p1.name'), unit: t('simulator.units.kg'), price: 34000, supplier: t('simulator.suppliers.carnicosOriente'), fefoDiscount: 0.15, defaultQty: 0 },
    { id: 102, name: t('simulator.products.burger.p2.name'), unit: t('simulator.units.block1kg'), price: 26000, supplier: t('simulator.suppliers.lacteosSantander'), fefoDiscount: 0.10, defaultQty: 0 },
    { id: 103, name: t('simulator.products.burger.p3.name'), unit: t('simulator.units.bag30'), price: 28000, supplier: t('simulator.suppliers.panaderiaGranVia'), fefoDiscount: 0.20, defaultQty: 0 },
    { id: 104, name: t('simulator.products.burger.p4.name'), unit: t('simulator.units.canister20l'), price: 92000, supplier: t('simulator.suppliers.distribucionesBucaramanga'), fefoDiscount: 0.05, defaultQty: 0 },
    { id: 105, name: t('simulator.products.burger.p5.name'), unit: t('simulator.units.pack1kg'), price: 31000, supplier: t('simulator.suppliers.avicolaPorcinosOriente'), fefoDiscount: 0.12, defaultQty: 0 },
  ],
  pizza: [
    { id: 201, name: t('simulator.products.pizza.p1.name'), unit: t('simulator.units.bag25kg'), price: 78000, supplier: t('simulator.suppliers.molinosOriente'), fefoDiscount: 0.15, defaultQty: 0 },
    { id: 202, name: t('simulator.products.pizza.p2.name'), unit: t('simulator.units.bar25kg'), price: 46000, supplier: t('simulator.suppliers.lacteosSantander'), fefoDiscount: 0.10, defaultQty: 0 },
    { id: 203, name: t('simulator.products.pizza.p3.name'), unit: t('simulator.units.canister5kg'), price: 32000, supplier: t('simulator.suppliers.salsasAndinas'), fefoDiscount: 0.12, defaultQty: 0 },
    { id: 204, name: t('simulator.products.pizza.p4.name'), unit: t('simulator.units.bag1kg'), price: 18000, supplier: t('simulator.suppliers.especiasBGA'), fefoDiscount: 0.20, defaultQty: 0 },
    { id: 205, name: t('simulator.products.pizza.p5.name'), unit: t('simulator.units.pack1kg'), price: 38000, supplier: t('simulator.suppliers.embutidosOriente'), fefoDiscount: 0.08, defaultQty: 0 },
  ],
  cafe: [
    { id: 301, name: t('simulator.products.cafe.p1.name'), unit: t('simulator.units.bag25kgCoffee'), price: 65000, supplier: t('simulator.suppliers.cafeMesaSantos'), fefoDiscount: 0.15, defaultQty: 0 },
    { id: 302, name: t('simulator.products.cafe.p2.name'), unit: t('simulator.units.box12l'), price: 42000, supplier: t('simulator.suppliers.lacteosSantander'), fefoDiscount: 0.10, defaultQty: 0 },
    { id: 303, name: t('simulator.products.cafe.p3.name'), unit: t('simulator.units.bag25kg'), price: 72000, supplier: t('simulator.suppliers.molinosOriente'), fefoDiscount: 0.15, defaultQty: 0 },
    { id: 304, name: t('simulator.products.cafe.p4.name'), unit: t('simulator.units.block5kg'), price: 58000, supplier: t('simulator.suppliers.lacteosOriente'), fefoDiscount: 0.10, defaultQty: 0 },
    { id: 305, name: t('simulator.products.cafe.p5.name'), unit: t('simulator.units.bag25kg'), price: 62000, supplier: t('simulator.suppliers.distribucionesBucaramanga'), fefoDiscount: 0.05, defaultQty: 0 },
  ],
  grill: [
    { id: 401, name: t('simulator.products.grill.p1.name'), unit: t('simulator.units.kg'), price: 42000, supplier: t('simulator.suppliers.carnicosOriente'), fefoDiscount: 0.15, defaultQty: 0 },
    { id: 402, name: t('simulator.products.grill.p2.name'), unit: t('simulator.units.kg'), price: 45000, supplier: t('simulator.suppliers.carnicosOriente'), fefoDiscount: 0.12, defaultQty: 0 },
    { id: 403, name: t('simulator.products.grill.p3.name'), unit: t('simulator.units.kg'), price: 26000, supplier: t('simulator.suppliers.porcinosOriente'), fefoDiscount: 0.18, defaultQty: 0 },
    { id: 404, name: t('simulator.products.grill.p4.name'), unit: t('simulator.units.bag15kg'), price: 28000, supplier: t('simulator.suppliers.distribucionesOriente'), fefoDiscount: 0.05, defaultQty: 0 },
    { id: 405, name: t('simulator.products.grill.p5.name'), unit: t('simulator.units.bag5kg'), price: 14000, supplier: t('simulator.suppliers.especiasSalesBGA'), fefoDiscount: 0.10, defaultQty: 0 },
  ],
};

const rolesData: LandingRole[] = [
  {
    key: 'admin',
    name: t('roles.data.admin.name'),
    summary: t('roles.data.admin.summary'),
    highlights: [t('roles.data.admin.highlights.h1'), t('roles.data.admin.highlights.h2'), t('roles.data.admin.highlights.h3')],
    mockupData: {
      title: t('roles.data.admin.mockup.title'),
      metrics: [
        { label: t('roles.data.admin.mockup.metrics.m1.label'), val: t('roles.data.admin.mockup.metrics.m1.val') },
        { label: t('roles.data.admin.mockup.metrics.m2.label'), val: t('roles.data.admin.mockup.metrics.m2.val') },
        { label: t('roles.data.admin.mockup.metrics.m3.label'), val: t('roles.data.admin.mockup.metrics.m3.val') },
      ],
      actionText: t('roles.data.admin.mockup.actionText'),
    },
  },
  {
    key: 'restaurante',
    name: t('roles.data.restaurante.name'),
    summary: t('roles.data.restaurante.summary'),
    highlights: [t('roles.data.restaurante.highlights.h1'), t('roles.data.restaurante.highlights.h2'), t('roles.data.restaurante.highlights.h3')],
    mockupData: {
      title: t('roles.data.restaurante.mockup.title'),
      metrics: [
        { label: t('roles.data.restaurante.mockup.metrics.m1.label'), val: t('roles.data.restaurante.mockup.metrics.m1.val') },
        { label: t('roles.data.restaurante.mockup.metrics.m2.label'), val: t('roles.data.restaurante.mockup.metrics.m2.val') },
        { label: t('roles.data.restaurante.mockup.metrics.m3.label'), val: t('roles.data.restaurante.mockup.metrics.m3.val') },
      ],
      actionText: t('roles.data.restaurante.mockup.actionText'),
    },
  },
  {
    key: 'proveedor',
    name: t('roles.data.proveedor.name'),
    summary: t('roles.data.proveedor.summary'),
    highlights: [t('roles.data.proveedor.highlights.h1'), t('roles.data.proveedor.highlights.h2'), t('roles.data.proveedor.highlights.h3')],
    mockupData: {
      title: t('roles.data.proveedor.mockup.title'),
      metrics: [
        { label: t('roles.data.proveedor.mockup.metrics.m1.label'), val: t('roles.data.proveedor.mockup.metrics.m1.val') },
        { label: t('roles.data.proveedor.mockup.metrics.m2.label'), val: t('roles.data.proveedor.mockup.metrics.m2.val') },
        { label: t('roles.data.proveedor.mockup.metrics.m3.label'), val: t('roles.data.proveedor.mockup.metrics.m3.val') },
      ],
      actionText: t('roles.data.proveedor.mockup.actionText'),
    },
  },
  {
    key: 'conductor',
    name: t('roles.data.conductor.name'),
    summary: t('roles.data.conductor.summary'),
    highlights: [t('roles.data.conductor.highlights.h1'), t('roles.data.conductor.highlights.h2'), t('roles.data.conductor.highlights.h3')],
    mockupData: {
      title: t('roles.data.conductor.mockup.title'),
      metrics: [
        { label: t('roles.data.conductor.mockup.metrics.m1.label'), val: t('roles.data.conductor.mockup.metrics.m1.val') },
        { label: t('roles.data.conductor.mockup.metrics.m2.label'), val: '42 km/h' },
        { label: t('roles.data.conductor.mockup.metrics.m3.label'), val: '10:48 AM' },
      ],
      actionText: t('roles.data.conductor.mockup.actionText'),
    },
  },
  {
    key: 'cajero',
    name: t('roles.data.cajero.name'),
    summary: t('roles.data.cajero.summary'),
    highlights: [t('roles.data.cajero.highlights.h1'), t('roles.data.cajero.highlights.h2'), t('roles.data.cajero.highlights.h3')],
    mockupData: {
      title: t('roles.data.cajero.mockup.title'),
      metrics: [
        { label: t('roles.data.cajero.mockup.metrics.m1.label'), val: t('roles.data.cajero.mockup.metrics.m1.val') },
        { label: t('roles.data.cajero.mockup.metrics.m2.label'), val: t('roles.data.cajero.mockup.metrics.m2.val') },
        { label: t('roles.data.cajero.mockup.metrics.m3.label'), val: t('roles.data.cajero.mockup.metrics.m3.val') },
      ],
      actionText: t('roles.data.cajero.mockup.actionText'),
    },
  },
];

const statuses: DeliveryStatus[] = [
  { id: 'recibido', label: t('statuses.recibido.label'), time: '10:14 AM', desc: t('statuses.recibido.desc'), speed: '0 km/h', eta: '28 min' },
  { id: 'confirmado', label: t('statuses.confirmado.label'), time: '10:18 AM', desc: t('statuses.confirmado.desc'), speed: t('statuses.confirmado.speed'), eta: '24 min' },
  { id: 'despacho', label: t('statuses.despacho.label'), time: '10:25 AM', desc: t('statuses.despacho.desc'), speed: '15 km/h', eta: '19 min' },
  { id: 'en_ruta', label: t('statuses.en_ruta.label'), time: '10:32 AM', desc: t('statuses.en_ruta.desc'), speed: '44 km/h', eta: '8 min' },
  { id: 'entregado', label: t('statuses.entregado.label'), time: '10:48 AM', desc: t('statuses.entregado.desc'), speed: t('statuses.entregado.speed'), eta: t('statuses.entregado.eta') },
];

return {
  appearance: DEFAULT_LANDING_APPEARANCE,
  nav: {
    features: t('nav.features'),
    simulator: t('nav.simulator'),
    roles: t('nav.roles'),
    howItWorks: t('nav.howItWorks'),
    benefits: t('nav.benefits'),
    login: t('nav.login'),
    register: t('nav.register'),
  },
  hero: {
    title: t('hero.title'),
    subtitle: t('hero.subtitle'),
    primaryCta: t('hero.primaryCta'),
    secondaryCta: t('hero.secondaryCta'),
    subtext: t('hero.subtext'),
    mapTitle: t('hero.mapTitle'),
    velLabel: t('hero.velLabel'),
    etaLabel: t('hero.etaLabel'),
    mapAriaLabel: t('hero.mapAriaLabel'),
    mapLabels: {
      warehouse: t('hero.mapLabels.warehouse'),
      restaurant: t('hero.mapLabels.restaurant'),
      viaduct: t('hero.mapLabels.viaduct'),
    },
    simulateCta: t('hero.simulateCta'),
    completeCta: t('hero.completeCta'),
  },
  marquee: {
    chips: [
      t('marquee.c1'),
      t('marquee.c2'),
      t('marquee.c3'),
      t('marquee.c4'),
      t('marquee.c5'),
      t('marquee.c6'),
      t('marquee.c7'),
      t('marquee.c8'),
      t('marquee.c9'),
    ],
  },
  stats: {
    items: [
      { value: '5', label: t('stats.s1') },
      { value: '99.8%', label: t('stats.s2') },
      { value: '100%', label: t('stats.s3') },
      { value: '0%', label: t('stats.s4') },
    ],
  },
  features: {
    title: t('features.title'),
    subtitle: t('features.subtitle'),
    items: [
      { title: t('features.i1.title'), description: t('features.i1.description') },
      { title: t('features.i2.title'), description: t('features.i2.description') },
      { title: t('features.i3.title'), description: t('features.i3.description') },
      { title: t('features.i4.title'), description: t('features.i4.description') },
      { title: t('features.i5.title'), description: t('features.i5.description') },
      { title: t('features.i6.title'), description: t('features.i6.description') },
    ],
  },
  simulator: {
    title: t('simulator.title'),
    subtitle: t('simulator.subtitle'),
    typeLabel: t('simulator.typeLabel'),
    ingredientsLabel: t('simulator.ingredientsLabel'),
    types: [
      { key: 'burger', label: t('simulator.types.burger') },
      { key: 'pizza', label: t('simulator.types.pizza') },
      { key: 'cafe', label: t('simulator.types.cafe') },
      { key: 'grill', label: t('simulator.types.grill') },
    ],
    productsByType,
    receipt: {
      title: t('simulator.receipt.title'),
      stamp: t('simulator.receipt.stamp'),
      issuer: t('simulator.receipt.issuer'),
      buyer: t('simulator.receipt.buyer'),
      date: t('simulator.receipt.date'),
      subtotal: t('simulator.receipt.subtotal'),
      savings: t('simulator.receipt.savings'),
      taxes: t('simulator.receipt.taxes'),
      total: t('simulator.receipt.total'),
      cufeLabel: t('simulator.receipt.cufeLabel'),
      submit: t('simulator.receipt.submit'),
      success: t('simulator.receipt.success'),
      decreaseLabel: t('simulator.receipt.decreaseLabel'),
      increaseLabel: t('simulator.receipt.increaseLabel'),
    },
  },
  roles: {
    title: t('roles.title'),
    subtitle: t('roles.subtitle'),
    ctaPrefix: t('roles.ctaPrefix'),
    actionLabel: t('roles.actionLabel'),
    data: rolesData,
  },
  steps: {
    title: t('steps.title'),
    subtitle: t('steps.subtitle'),
    items: [
      { number: '01', title: t('steps.i1.title'), description: t('steps.i1.description') },
      { number: '02', title: t('steps.i2.title'), description: t('steps.i2.description') },
      { number: '03', title: t('steps.i3.title'), description: t('steps.i3.description') },
      { number: '04', title: t('steps.i4.title'), description: t('steps.i4.description') },
    ],
  },
  comparison: {
    title: t('comparison.title'),
    subtitle: t('comparison.subtitle'),
    headers: {
      aspect: t('comparison.headers.aspect'),
      traditional: t('comparison.headers.traditional'),
      xupply: t('comparison.headers.xupply'),
    },
    rows: [
      { aspect: t('comparison.rows.r1.aspect'), traditional: t('comparison.rows.r1.traditional'), xupply: t('comparison.rows.r1.xupply') },
      { aspect: t('comparison.rows.r2.aspect'), traditional: t('comparison.rows.r2.traditional'), xupply: t('comparison.rows.r2.xupply') },
      { aspect: t('comparison.rows.r3.aspect'), traditional: t('comparison.rows.r3.traditional'), xupply: t('comparison.rows.r3.xupply') },
      { aspect: t('comparison.rows.r4.aspect'), traditional: t('comparison.rows.r4.traditional'), xupply: t('comparison.rows.r4.xupply') },
      { aspect: t('comparison.rows.r5.aspect'), traditional: t('comparison.rows.r5.traditional'), xupply: t('comparison.rows.r5.xupply') },
    ],
    scrollHint: t('comparison.scrollHint'),
  },
  testimonials: {
    title: t('testimonials.title'),
    items: [
      {
        quote: t('testimonials.i1.quote'),
        author: 'Chef Andrés Montoya',
        role: t('testimonials.i1.role'),
      },
      {
        quote: t('testimonials.i2.quote'),
        author: 'Claudia Valenzuela',
        role: t('testimonials.i2.role'),
      },
    ],
  },
  cta: {
    titleLead: t('cta.titleLead'),
    titleHighlight: t('cta.titleHighlight'),
    subtitle: t('cta.subtitle'),
    register: t('cta.register'),
    download: t('cta.download'),
  },
  footer: {
    copyright: t('footer.copyright'),
    creditsBefore: t('footer.creditsBefore'),
    authorOne: 'Juan Berroteran',
    creditsBetween: t('footer.creditsBetween'),
    authorTwo: 'Fabio Chamorro',
    contactLabel: t('footer.contactLabel'),
    contactEmail: 'jdbpberroteran@gmail.com',
    location: t('footer.location'),
    links: {
      features: t('footer.links.features'),
      simulator: t('footer.links.simulator'),
      roles: t('footer.links.roles'),
      login: t('footer.links.login'),
      register: t('footer.links.register'),
    },
  },
  banners: {
    items: [
      {
        label: t('banners.i1.label'),
        title: t('banners.i1.title'),
        body: t('banners.i1.body'),
        image_url: '',
        link_url: '/register',
      },
    ],
  },
  news: {
    title: t('news.title'),
    subtitle: t('news.subtitle'),
    items: [
      {
        title: t('news.i1.title'),
        summary: t('news.i1.summary'),
        date: '2026-09-01',
        image_url: '',
        link_url: '',
      },
      {
        title: t('news.i2.title'),
        summary: t('news.i2.summary'),
        date: '2026-09-15',
        image_url: '',
        link_url: '',
      },
    ],
  },
  statuses,
  words: [t('words.w1'), t('words.w2'), t('words.w3'), t('words.w4'), t('words.w5')],
};
}

let cachedLanguage: string | undefined;
let cachedDefaults: LandingContent | undefined;

/** Defaults de la landing ya traducidos al idioma activo. */
export function getDefaultLandingContent(): LandingContent {
  const language = i18n.resolvedLanguage ?? i18n.language;
  if (!cachedDefaults || cachedLanguage !== language) {
    cachedLanguage = language;
    cachedDefaults = buildDefaultLandingContent();
  }
  return cachedDefaults;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function deepMerge<T>(defaults: T, published: Record<string, unknown>): T {
  const result: Record<string, unknown> = { ...(defaults as Record<string, unknown>) };
  for (const [key, value] of Object.entries(published)) {
    if (key === '__proto__' || key === 'constructor' || value === undefined || value === null) continue;
    const current = result[key];
    // Un valor publicado con forma distinta a la del default rompería los
    // `.map()`/`reduce()` de la landing; lo ignoramos y conservamos el default.
    if (current !== undefined) {
      if (Array.isArray(current) !== Array.isArray(value)) continue;
      if (['string', 'number', 'boolean'].includes(typeof current) && typeof current !== typeof value) continue;
    }
    result[key] = isPlainObject(value) && isPlainObject(current)
      ? deepMerge(current, value)
      : value;
  }
  return result as T;
}

/** Combina el contenido publicado con los valores por defecto. */
export function mergeLandingContent(published: unknown): LandingContent {
  if (!isPlainObject(published)) return getDefaultLandingContent();
  return deepMerge(getDefaultLandingContent(), published);
}
