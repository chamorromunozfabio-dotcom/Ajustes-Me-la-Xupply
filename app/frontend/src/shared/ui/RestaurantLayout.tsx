import { Link, NavLink, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useShellContent } from '../context/ShellContext';
import { useLanguage } from '../context/LanguageContext';
import { shellLabel } from '../lib/shellContent';
import NotificationBell from './NotificationBell';
import ShellMobileNav from './ShellMobileNav';
import {
  IconDashboard, IconCatalog, IconOrders, IconInventory,
  IconGps, IconSuppliers, IconInvoice, IconAccounting, IconPlans, IconCart,
} from './Icons';

function sectionFromPath(pathname: string): string {
  if (pathname.startsWith('/mercado')) return 'mercado';
  if (pathname.startsWith('/gestion') || pathname.startsWith('/comercio') || pathname.startsWith('/administracion')) return 'gestion';
  if (pathname.startsWith('/ajustes') || pathname.startsWith('/mi-perfil')) return 'ajustes';
  return 'inicio';
}

export default function RestaurantLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { count: cartCount } = useCart();
  const shell = useShellContent();
  const label = (key: keyof typeof shell.labels, fallback: string) => shellLabel(shell, key, fallback);

  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'gerente') return <>{children}</>;

  const tabs = [
    { key: 'inicio', label: label('home', t('nav.home')), to: '/', icon: IconDashboard, end: true },
    { key: 'mercado', label: label('market', t('nav.market')), to: '/mercado/catalogo', icon: IconCatalog },
    { key: 'gestion', label: label('management', t('nav.management')), to: '/gestion/inventario', icon: IconInventory },
  ] as const;

  const subnavMap: Record<string, Array<{ to: string; label: string; icon: any }>> = {
    mercado: [
      { to: '/mercado/catalogo', label: label('catalog', t('nav.catalog')), icon: IconCatalog },
      { to: '/mercado/pedidos', label: label('orders', t('nav.orders')), icon: IconOrders },
      { to: '/mercado/proveedores', label: label('directory', t('nav.suppliers')), icon: IconSuppliers },
    ],
    gestion: [
      { to: '/gestion/inventario', label: t('nav.inventory'), icon: IconInventory },
      { to: '/gestion/radar', label: t('nav.stock_radar'), icon: IconGps },
      { to: '/gestion/facturacion', label: t('nav.billing'), icon: IconInvoice },
      { to: '/gestion/contabilidad', label: t('nav.accounting'), icon: IconAccounting },
      { to: '/gestion/planes', label: t('nav.plans'), icon: IconPlans },
    ],
  };

  const section = sectionFromPath(pathname);
  const subnav = subnavMap[section];
  const rootPaths = new Set(['/', '/mercado/catalogo', '/gestion/inventario', '/ajustes']);
  const showBack = !rootPaths.has(pathname);
  const handleBack = () => {
    if (window.history.length > 1) navigate(-1);
    else navigate('/');
  };

  return (
    <div className="space-y-4">
      <div
        className="md:hidden sticky top-2 z-40 flex items-center justify-between gap-2 rounded-2xl px-3 py-2.5 text-white shadow-lg border border-white/10"
        style={{ background: 'linear-gradient(120deg, var(--shell-header-from, #0C6A5D), var(--shell-header-via, #148F7C), var(--shell-header-to, #107A6B))', color: 'var(--shell-header-text, #FFFFFF)' }}
      >
        <div className="flex items-center gap-2 min-w-0">
          {showBack && (
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 transition active:scale-95"
              aria-label={t('back')}
              title={t('back')}
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
          )}
          <span className="text-sm font-black tracking-tight truncate">Xupply</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {shell.visibility.showCart && (
            <Link
              to="/mercado/carrito"
              className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/15 transition hover:bg-white/20 active:scale-95"
              title={t('nav.cart')}
              aria-label={t('nav.cart')}
            >
              <IconCart className="h-4 w-4" />
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-400 px-1 text-[10px] font-black text-slate-900">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </Link>
          )}
          <NotificationBell />
          <ShellMobileNav items={tabs} subitems={subnav} activeKey={section} />
        </div>
      </div>

      {showBack && (
        <div className="hidden md:flex">
          <button type="button" onClick={handleBack} className="x-btn inline-flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" />
            <span>{t('back')}</span>
          </button>
        </div>
      )}

      <nav className="hidden md:block x-shell-rail">
        <div className="flex gap-1.5 w-full justify-center">
          {tabs.map((tab) => {
            const active = section === tab.key;
            const Icon = tab.icon;
            return (
              <NavLink
                key={tab.key}
                to={tab.to}
                end={'end' in tab ? tab.end : undefined}
                className={`x-shell-rail-link flex items-center gap-2 px-3.5 py-2.5 rounded-xl font-medium text-xs sm:text-sm transition whitespace-nowrap ${
                  active
                    ? 'bg-brand text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>

      <div className={subnav ? 'flex flex-col md:flex-row gap-4' : ''}>
        {subnav && (
          <aside className="hidden md:block w-56 shrink-0">
            <div className="x-shell-rail sticky top-32">
              <nav className="x-shell-rail__nav flex flex-col gap-1.5">
                {subnav.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `x-shell-rail-link flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-medium text-xs sm:text-sm transition whitespace-nowrap ${
                        isActive
                          ? 'bg-brand text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`
                    }
                  >
                    <item.icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                ))}
              </nav>
            </div>
          </aside>
        )}
        <main className={subnav ? 'flex-1 overflow-x-hidden min-h-[400px]' : ''}>
          {children}
        </main>
      </div>
    </div>
  );
}
