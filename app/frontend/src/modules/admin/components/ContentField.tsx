import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { isExternalHttpUrl, isSafeLink } from '../../../shared/lib/safeValues';

type Translate = TFunction;

export type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

export const LABELS: Record<string, string> = {
  appearance: 'content.labels.appearance',
  backgroundType: 'content.labels.backgroundType',
  backgroundColor: 'content.labels.backgroundColor',
  backgroundImageUrl: 'content.labels.backgroundImageUrl',
  backgroundOverlayColor: 'content.labels.backgroundOverlayColor',
  backgroundOverlay: 'content.labels.backgroundOverlay',
  brandColor: 'content.labels.brandColor',
  brandDarkColor: 'content.labels.brandDarkColor',
  brandLightColor: 'content.labels.brandLightColor',
  accentColor: 'content.labels.accentColor',
  textColor: 'content.labels.textColor',
  mutedTextColor: 'content.labels.mutedTextColor',
  auroraEnabled: 'content.labels.auroraEnabled',
  auroraColors: 'content.labels.auroraColors',
  auroraOpacity: 'content.labels.auroraOpacity',
  auroraSpeed: 'content.labels.auroraSpeed',
  particlesEnabled: 'content.labels.particlesEnabled',
  particleColor: 'content.labels.particleColor',
  particleOpacity: 'content.labels.particleOpacity',
  particleCount: 'content.labels.particleCount',
  nav: 'content.labels.nav',
  hero: 'content.labels.hero',
  marquee: 'content.labels.marquee',
  stats: 'content.labels.stats',
  features: 'content.labels.features',
  simulator: 'content.labels.simulator',
  roles: 'content.labels.roles',
  steps: 'content.labels.steps',
  comparison: 'content.labels.comparison',
  testimonials: 'content.labels.testimonials',
  cta: 'content.labels.cta',
  footer: 'content.labels.footer',
  banners: 'content.labels.banners',
  news: 'content.labels.news',
  statuses: 'content.labels.statuses',
  words: 'content.labels.words',
  title: 'content.labels.title',
  subtitle: 'content.labels.subtitle',
  label: 'content.labels.label',
  body: 'content.labels.body',
  summary: 'content.labels.summary',
  description: 'content.labels.description',
  name: 'content.labels.name',
  value: 'content.labels.value',
  key: 'content.labels.key',
  price: 'content.labels.price',
  unit: 'content.labels.unit',
  supplier: 'content.labels.supplier',
  fefoDiscount: 'content.labels.fefoDiscount',
  image_url: 'content.labels.image_url',
  link_url: 'content.labels.link_url',
  date: 'content.labels.date',
  author: 'content.labels.author',
  quote: 'content.labels.quote',
  role: 'content.labels.role',
  titleLead: 'content.labels.titleLead',
  titleHighlight: 'content.labels.titleHighlight',
  primaryCta: 'content.labels.primaryCta',
  secondaryCta: 'content.labels.secondaryCta',
  ctaPrefix: 'content.labels.ctaPrefix',
  actionLabel: 'content.labels.actionLabel',
  simulateCta: 'content.labels.simulateCta',
  completeCta: 'content.labels.completeCta',
  mapTitle: 'content.labels.mapTitle',
  velLabel: 'content.labels.velLabel',
  etaLabel: 'content.labels.etaLabel',
  mapAriaLabel: 'content.labels.mapAriaLabel',
  mapLabels: 'content.labels.mapLabels',
  warehouse: 'content.labels.warehouse',
  restaurant: 'content.labels.restaurant',
  viaduct: 'content.labels.viaduct',
  typeLabel: 'content.labels.typeLabel',
  ingredientsLabel: 'content.labels.ingredientsLabel',
  items: 'content.labels.items',
  rows: 'content.labels.rows',
  headers: 'content.labels.headers',
  scrollHint: 'content.labels.scrollHint',
  highlights: 'content.labels.highlights',
  metrics: 'content.labels.metrics',
  mockupData: 'content.labels.mockupData',
  actionText: 'content.labels.actionText',
  contacts: 'content.labels.contacts',
  links: 'content.labels.links',
  copyright: 'content.labels.copyright',
  creditsBefore: 'content.labels.creditsBefore',
  creditsBetween: 'content.labels.creditsBetween',
  authorOne: 'content.labels.authorOne',
  authorTwo: 'content.labels.authorTwo',
  contactLabel: 'content.labels.contactLabel',
  contactEmail: 'content.labels.contactEmail',
  location: 'content.labels.location',
  stamp: 'content.labels.stamp',
  issuer: 'content.labels.issuer',
  buyer: 'content.labels.buyer',
  subtotal: 'content.labels.subtotal',
  savings: 'content.labels.savings',
  taxes: 'content.labels.taxes',
  total: 'content.labels.total',
  cufeLabel: 'content.labels.cufeLabel',
  submit: 'content.labels.submit',
  success: 'content.labels.success',
  decreaseLabel: 'content.labels.decreaseLabel',
  increaseLabel: 'content.labels.increaseLabel',
  speed: 'content.labels.speed',
  eta: 'content.labels.eta',
  desc: 'content.labels.desc',
  time: 'content.labels.time',
  chips: 'content.labels.chips',
  download: 'content.labels.download',
  brand: 'content.labels.brand',
  productName: 'content.labels.productName',
  tagline: 'content.labels.tagline',
  logoImageUrl: 'content.labels.logoImageUrl',
  showMark: 'content.labels.showMark',
  showWordmark: 'content.labels.showWordmark',
  primaryColor: 'content.labels.primaryColor',
  primaryDarkColor: 'content.labels.primaryDarkColor',
  primaryLightColor: 'content.labels.primaryLightColor',
  headerFrom: 'content.labels.headerFrom',
  headerVia: 'content.labels.headerVia',
  headerTo: 'content.labels.headerTo',
  headerTextColor: 'content.labels.headerTextColor',
  pageBackgroundLight: 'content.labels.pageBackgroundLight',
  pageBackgroundDark: 'content.labels.pageBackgroundDark',
  pageTextColor: 'content.labels.pageTextColor',
  labels: 'content.labels.labels',
  visibility: 'content.labels.visibility',
  notice: 'content.labels.notice',
  enabled: 'content.labels.enabled',
  text: 'content.labels.text',
  linkLabel: 'content.labels.linkLabel',
  showTopNav: 'content.labels.showTopNav',
  showBottomNav: 'content.labels.showBottomNav',
  showCart: 'content.labels.showCart',
  showLanguage: 'content.labels.showLanguage',
  showTheme: 'content.labels.showTheme',
  showNotifications: 'content.labels.showNotifications',
  showBrandTagline: 'content.labels.showBrandTagline',
  showUserChip: 'content.labels.showUserChip',
  showLogout: 'content.labels.showLogout',
  home: 'content.labels.home',
  market: 'content.labels.market',
  management: 'content.labels.management',
  sales: 'content.labels.sales',
  catalog: 'content.labels.catalog',
  orders: 'content.labels.orders',
  assignedOrder: 'content.labels.assignedOrder',
  cart: 'content.labels.cart',
  menu: 'content.labels.menu',
  logout: 'content.labels.logout',
  activity: 'content.labels.activity',
  panel: 'content.labels.panel',
  users: 'content.labels.users',
  permissions: 'content.labels.permissions',
  audit: 'content.labels.audit',
  stores: 'content.labels.stores',
  directory: 'content.labels.directory',
  clients: 'content.labels.clients',
  myCatalog: 'content.labels.myCatalog',
  myRoute: 'content.labels.myRoute',
  dashboard: 'content.labels.dashboard',
  radar: 'content.labels.radar',
  verifications: 'content.labels.verifications',
  adminTagline: 'content.labels.adminTagline',
  verifierTagline: 'content.labels.verifierTagline',
  supplierTagline: 'content.labels.supplierTagline',
  driverTagline: 'content.labels.driverTagline',
  restaurantTagline: 'content.labels.restaurantTagline',
};

export function humanize(key: string, t?: Translate): string {
  if (t) {
    const translated = t(LABELS[key] ?? `content.labels.${key}`, { defaultValue: '' });
    if (translated) return translated;
  }
  return key
    .replace(/\.\w+$/, '')
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/^./, (c) => c.toUpperCase());
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

const COLOR_KEYS = new Set([
  'backgroundColor',
  'backgroundOverlayColor',
  'brandColor',
  'brandDarkColor',
  'brandLightColor',
  'accentColor',
  'textColor',
  'mutedTextColor',
  'particleColor',
  'headerFrom',
  'headerVia',
  'headerTo',
  'headerTextColor',
  'pageBackgroundLight',
  'pageBackgroundDark',
  'pageTextColor',
]);

const RANGES: Record<string, { min: number; max: number; step: number; unit: string }> = {
  backgroundOverlay: { min: 0, max: 100, step: 1, unit: '%' },
  auroraOpacity: { min: 0, max: 100, step: 1, unit: '%' },
  auroraSpeed: { min: 4, max: 90, step: 1, unit: ' s' },
  particleOpacity: { min: 0, max: 100, step: 1, unit: '%' },
  particleCount: { min: 0, max: 120, step: 1, unit: '' },
};

const SELECT_OPTIONS: Record<string, string[]> = {
  backgroundType: ['gradient', 'solid', 'image'],
};

const SELECT_LABEL_KEYS: Record<string, Record<string, string>> = {
  backgroundType: {
    gradient: 'content.select.gradient',
    solid: 'content.select.solid',
    image: 'content.select.image',
  },
};

function isColorField(fieldKey: string): boolean {
  return COLOR_KEYS.has(fieldKey) || /color$/i.test(fieldKey) || /\.color$/i.test(fieldKey);
}

function isImageField(fieldKey: string): boolean {
  return fieldKey === 'image_url' || fieldKey === 'backgroundImageUrl' || fieldKey === 'logoImageUrl';
}

interface FieldProps {
  fieldKey: string;
  label: string;
  value: JsonValue;
  onChange: (value: JsonValue) => void;
}

/** Editor contextual: color, URL externa, select, rango, texto y listas anidadas. */
export function ContentField({ fieldKey, label, value, onChange }: FieldProps) {
  const { t } = useTranslation('admin');

  if (typeof value === 'string') {
    const selectOptions = SELECT_OPTIONS[fieldKey];
    if (selectOptions) {
      return (
        <label className="ce-field">
          {label ? <span className="ce-field__label">{label}</span> : null}
          <select
            className="ce-input"
            value={value}
            onChange={(e) => onChange(e.target.value)}
          >
            {selectOptions.map((option) => (
              <option key={option} value={option}>
                {SELECT_LABEL_KEYS[fieldKey]?.[option]
                  ? t(SELECT_LABEL_KEYS[fieldKey][option])
                  : option}
              </option>
            ))}
          </select>
        </label>
      );
    }

    if (isColorField(fieldKey)) {
      return (
        <label className="ce-field">
          {label ? <span className="ce-field__label">{label}</span> : null}
          <span className="ce-color">
            <input
              type="color"
              aria-label={t('content.field.color_selector', { label: label || humanize(fieldKey, t) })}
              value={/^#[\da-f]{6}$/i.test(value) ? value : '#0284c7'}
              onChange={(e) => onChange(e.target.value)}
            />
            <input
              className="ce-input ce-input--mono"
              value={value}
              onChange={(e) => onChange(e.target.value)}
            />
          </span>
        </label>
      );
    }

    if (isImageField(fieldKey)) {
      const valid = isExternalHttpUrl(value);
      return (
        <label className="ce-field">
          {label ? <span className="ce-field__label">{label}</span> : null}
          <input
            className="ce-input"
            type="url"
            placeholder={t('content.field.image_placeholder')}
            value={value}
            onChange={(e) => onChange(e.target.value)}
          />
          {value ? (
            valid ? (
              <span className="ce-image-preview">
                <img
                  src={value}
                  alt={t('content.field.preview_alt')}
                  onError={(e) => { e.currentTarget.style.display = 'none'; }}
                />
                <a href={value} target="_blank" rel="noreferrer">{t('content.field.open_image')}</a>
              </span>
            ) : (
              <span className="ce-field__hint ce-field__hint--warn">
                {t('content.field.image_warning')}
              </span>
            )
          ) : (
            <span className="ce-field__hint">{t('content.field.image_hint')}</span>
          )}
        </label>
      );
    }

    if (fieldKey === 'link_url' || fieldKey === 'linkUrl') {
      const valid = !value || isSafeLink(value);
      return (
        <label className="ce-field">
          {label ? <span className="ce-field__label">{label}</span> : null}
          <input
            className="ce-input"
            type="text"
            placeholder={t('content.field.link_placeholder')}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onBlur={(e) => {
              // No se publica un enlace inseguro: se descarta al salir del campo.
              if (e.target.value.trim() && !isSafeLink(e.target.value)) onChange('');
            }}
          />
          {!valid ? <span className="ce-field__hint ce-field__hint--warn">{t('content.field.link_warning')}</span> : null}
        </label>
      );
    }

    const long = value.length > 90 || /\n/.test(value);
    return (
      <label className="ce-field">
        {label ? <span className="ce-field__label">{label}</span> : null}
        {long ? (
          <textarea
            className="ce-input"
            rows={3}
            value={value}
            onChange={(e) => onChange(e.target.value)}
          />
        ) : (
          <input
            className="ce-input"
            value={value}
            onChange={(e) => onChange(e.target.value)}
          />
        )}
      </label>
    );
  }

  if (typeof value === 'number') {
    const range = RANGES[fieldKey];
    if (range) {
      const safe = Number.isFinite(value) ? value : range.min;
      return (
        <label className="ce-field">
          <span className="ce-field__label">
            {label} <b className="ce-field__value">{safe}{range.unit}</b>
          </span>
          <input
            className="ce-range"
            type="range"
            min={range.min}
            max={range.max}
            step={range.step}
            value={safe}
            onChange={(e) => onChange(Number(e.target.value))}
          />
        </label>
      );
    }
    return (
      <label className="ce-field">
        {label ? <span className="ce-field__label">{label}</span> : null}
        <input
          className="ce-input"
          type="number"
          step="any"
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
        />
      </label>
    );
  }

  if (typeof value === 'boolean') {
    return (
      <label className="ce-switch">
        <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} />
        <span className="ce-switch__track" aria-hidden="true"><i /></span>
        <span>{label}</span>
      </label>
    );
  }

  if (Array.isArray(value)) {
    const colorList = /colors$/i.test(fieldKey);
    return (
      <div className="ce-array">
        {label ? <p className="ce-array__title">{label} <span>({value.length})</span></p> : null}
        {value.map((item, index) => (
          <div className="ce-array__item" key={index}>
            <div className="ce-array__item-head">
              <span>#{index + 1}</span>
              <button
                type="button"
                className="ce-btn ce-btn--danger"
                onClick={() => onChange(value.filter((_, i) => i !== index))}
              >
                {t('content.field.delete_item')}
              </button>
            </div>
            <ContentField
              fieldKey={colorList ? `${fieldKey}.color` : `${fieldKey}.item`}
              label={colorList ? t('content.field.color_item', { index: index + 1 }) : ''}
              value={item}
              onChange={(next) => onChange(value.map((old, i) => (i === index ? next : old)))}
            />
          </div>
        ))}
        <button
          type="button"
          className="ce-btn ce-btn--add"
          onClick={() => onChange([...value, value.length ? clone(value[value.length - 1]) : ''])}
        >
          {t('content.field.add_item')}
        </button>
      </div>
    );
  }

  if (value && typeof value === 'object') {
    return (
      <div className="ce-object">
        {Object.entries(value).map(([key, child]) => (
          <ContentField
            key={key}
            fieldKey={key}
            label={humanize(key, t)}
            value={child}
            onChange={(next) => onChange({ ...value, [key]: next } as JsonValue)}
          />
        ))}
      </div>
    );
  }

  return null;
}
