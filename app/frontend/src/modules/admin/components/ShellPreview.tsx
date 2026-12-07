import {
  Bell,
  ClipboardList,
  Home,
  LayoutDashboard,
  MapPin,
  Menu,
  Moon,
  Package,
  Search,
  ShieldCheck,
  ShoppingCart,
  Store,
  Truck,
  Users,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getShellAppearanceStyle } from '../../../shared/lib/shellAppearance';
import { isExternalHttpUrl } from '../../../shared/lib/safeValues';
import type { ShellContent, ShellPreviewRole } from '../../../shared/lib/shellContent';

interface Props {
  content: ShellContent;
  role?: ShellPreviewRole;
}

function roleTagline(content: ShellContent, role: ShellPreviewRole, t: (k: string) => string) {
  const byRole: Record<ShellPreviewRole, { key: keyof ShellContent['labels']; fallback: string }> = {
    admin: { key: 'adminTagline', fallback: t('content.preview_roles.admin_tagline') },
    gerente: { key: 'restaurantTagline', fallback: t('content.preview_roles.gerente_tagline') },
    proveedor_admin: { key: 'supplierTagline', fallback: t('content.preview_roles.proveedor_tagline') },
    domiciliario: { key: 'driverTagline', fallback: t('content.preview_roles.driver_tagline') },
    verificador: { key: 'verifierTagline', fallback: t('content.preview_roles.verificador_tagline') },
  };
  const cfg = byRole[role];
  const custom = (content.labels[cfg.key] || '').trim();
  return custom || content.brand.tagline.trim() || cfg.fallback;
}

export function ShellPreview({ content, role = 'admin' }: Props) {
  const { t } = useTranslation('admin');
  const { brand, appearance, visibility, notice } = content;
  const logo = isExternalHttpUrl(brand.logoImageUrl) ? brand.logoImageUrl : '';
  const L = (key: keyof ShellContent['labels'], fallbackKey: string) =>
    (content.labels[key] || '').trim() || t(fallbackKey);

  const topNavItems: Record<ShellPreviewRole, string[]> = {
    admin: [L('panel', 'content.labels.panel'), L('users', 'content.labels.users'), L('audit', 'content.labels.audit')],
    gerente: [L('home', 'content.labels.home'), L('catalog', 'content.labels.catalog'), L('orders', 'content.labels.orders')],
    proveedor_admin: [L('home', 'content.labels.home'), L('myCatalog', 'content.labels.myCatalog'), L('orders', 'content.labels.orders')],
    domiciliario: [L('home', 'content.labels.home'), L('myRoute', 'content.labels.myRoute'), L('orders', 'content.labels.orders')],
    verificador: [L('panel', 'content.labels.panel'), L('verifications', 'content.labels.verifications'), L('stores', 'content.labels.stores')],
  };

  const sideItems: Record<ShellPreviewRole, { icon: typeof Home; label: string; active?: boolean }[]> = {
    admin: [
      { icon: LayoutDashboard, label: L('panel', 'content.labels.panel'), active: true },
      { icon: Users, label: L('users', 'content.labels.users') },
      { icon: ShieldCheck, label: L('roles', 'content.labels.roles') },
      { icon: ClipboardList, label: L('audit', 'content.labels.audit') },
    ],
    gerente: [
      { icon: Search, label: L('catalog', 'content.labels.catalog'), active: true },
      { icon: Package, label: L('orders', 'content.labels.orders') },
      { icon: Store, label: L('directory', 'content.labels.directory') },
    ],
    proveedor_admin: [
      { icon: Store, label: L('myCatalog', 'content.labels.myCatalog'), active: true },
      { icon: Package, label: L('orders', 'content.labels.orders') },
      { icon: Users, label: L('clients', 'content.labels.clients') },
    ],
    domiciliario: [
      { icon: Truck, label: L('myRoute', 'content.labels.myRoute'), active: true },
      { icon: Package, label: L('orders', 'content.labels.orders') },
    ],
    verificador: [
      { icon: ShieldCheck, label: L('verifications', 'content.labels.verifications'), active: true },
      { icon: Store, label: L('stores', 'content.labels.stores') },
      { icon: Users, label: L('users', 'content.labels.users') },
    ],
  };

  const bottomItems: Record<ShellPreviewRole, { icon: typeof Home; label: string; active?: boolean }[]> = {
    admin: [
      { icon: LayoutDashboard, label: L('panel', 'content.labels.panel'), active: true },
      { icon: Users, label: L('users', 'content.labels.users') },
      { icon: ClipboardList, label: L('audit', 'content.labels.audit') },
      { icon: Menu, label: L('menu', 'content.labels.menu') },
    ],
    gerente: [
      { icon: Home, label: L('dashboard', 'content.labels.dashboard'), active: true },
      { icon: Search, label: L('catalog', 'content.labels.catalog') },
      { icon: Package, label: L('orders', 'content.labels.orders') },
      { icon: Menu, label: L('menu', 'content.labels.menu') },
    ],
    proveedor_admin: [
      { icon: Home, label: L('dashboard', 'content.labels.dashboard'), active: true },
      { icon: Store, label: L('myCatalog', 'content.labels.myCatalog') },
      { icon: Package, label: L('orders', 'content.labels.orders') },
      { icon: Menu, label: L('menu', 'content.labels.menu') },
    ],
    domiciliario: [
      { icon: Truck, label: L('myRoute', 'content.labels.myRoute'), active: true },
      { icon: Package, label: L('orders', 'content.labels.orders') },
      { icon: MapPin, label: L('radar', 'content.labels.radar') },
      { icon: Menu, label: L('menu', 'content.labels.menu') },
    ],
    verificador: [
      { icon: ShieldCheck, label: L('verifications', 'content.labels.verifications'), active: true },
      { icon: Store, label: L('stores', 'content.labels.stores') },
      { icon: Users, label: L('users', 'content.labels.users') },
      { icon: Menu, label: L('menu', 'content.labels.menu') },
    ],
  };

  const showCart = role === 'gerente' && visibility.showCart;
  const headerClass = role === 'proveedor_admin' ? 'sp__header sp__header--supplier' : 'sp__header';

  return (
    <div className="sp" style={getShellAppearanceStyle(appearance)}>
      {notice.enabled && notice.text.trim() ? (
        <div className="sp__notice">
          <span>{notice.text}</span>
          {notice.linkLabel.trim() ? <b>{notice.linkLabel}</b> : null}
        </div>
      ) : null}

      <div className="sp__page">
        <div className={headerClass}>
          <div className="sp__brand">
            {logo ? <img src={logo} alt={brand.productName} /> : null}
            {brand.showMark && !logo ? <span className="sp__mark">X</span> : null}
            <div>
              <b>{brand.productName}</b>
              {visibility.showBrandTagline ? <small>{roleTagline(content, role, t)}</small> : null}
            </div>
          </div>
          {visibility.showTopNav ? (
            <div className="sp__nav">
              {topNavItems[role].map((item, i) => (
                <span key={item} className={i === 0 ? 'sp__active' : ''}>{item}</span>
              ))}
            </div>
          ) : null}
          <div className="sp__actions">
            {showCart ? <i><ShoppingCart size={11} /></i> : null}
            {visibility.showNotifications ? <i><Bell size={11} /></i> : null}
            {visibility.showLanguage ? <i>ES</i> : null}
            {visibility.showTheme ? <i><Moon size={11} /></i> : null}
            {visibility.showUserChip ? <i className="sp__chip">{t(`content.preview_roles.${role === 'proveedor_admin' ? 'proveedor' : role}_user`)}</i> : null}
            <b>{L('menu', 'content.labels.menu')}</b>
          </div>
        </div>

        <div className="sp__layout">
          <aside className="sp__side">
            {sideItems[role].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className={`sp__side-item${item.active ? ' sp__side-item--active' : ''}`}>
                  <Icon size={11} />
                  <span>{item.label}</span>
                </div>
              );
            })}
          </aside>

          <div className="sp__body">
            <p className="sp__eyebrow">{t(`content.preview_roles.${role}_eyebrow`)}</p>
            <div className="sp__card">
              <b>{t(`content.preview_roles.${role}_title`)}</b>
              <span>{t(`content.preview_roles.${role}_note`)}</span>
              <div className="sp__buttons">
                <i className="sp__button">{topNavItems[role][0]}</i>
                <i className="sp__button sp__button--ghost">{topNavItems[role][1]}</i>
              </div>
            </div>
            <div className="sp__mini-grid">
              {[1, 2, 3].map((n) => (
                <div key={n} className="sp__mini-card">
                  <small>{t(`content.preview_roles.metric_${n}`)}</small>
                  <strong>{role === 'domiciliario' ? ['3', '12 km', '24 min'][n - 1] : role === 'proveedor_admin' ? ['8', '24', '$2.4M'][n - 1] : ['12', '5', '98%'][n - 1]}</strong>
                </div>
              ))}
            </div>
            <div className="sp__swatches">
              {[appearance.primaryColor, appearance.primaryDarkColor, appearance.primaryLightColor, appearance.accentColor, appearance.headerFrom].map((color, index) => (
                <span key={index} style={{ background: color }} title={color} />
              ))}
            </div>
          </div>
        </div>

        {visibility.showBottomNav ? (
          <div className="sp__bottom">
            {bottomItems[role].map((item) => {
              const Icon = item.icon;
              return (
                <span key={item.label} className={item.active ? 'sp__bottom-active' : ''}>
                  <Icon size={10} /> {item.label}
                </span>
              );
            })}
          </div>
        ) : null}
      </div>
    </div>
  );
}
