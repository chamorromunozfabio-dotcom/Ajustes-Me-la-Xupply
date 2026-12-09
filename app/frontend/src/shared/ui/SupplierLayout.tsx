import { NavLink, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useShellContent } from '../context/ShellContext';
import { useLanguage } from '../context/LanguageContext';
import { shellLabel } from '../lib/shellContent';
import NotificationBell from './NotificationBell';
import AccountMenu from './AccountMenu';
import {
  IconDashboard, IconCatalog, IconOrders, IconInventory,
  IconGps, IconInvoice, IconAccounting, IconTeam,
} from './Icons';

function sectionFromPath(pathname: string): string {
  if (pathname.startsWith('/ajustes') || pathname.startsWith('/mi-perfil')) return 'ajustes';
  if (
    pathname.startsWith('/catalogo') ||
    pathname.startsWith('/pedidos') ||
    pathname.startsWith('/clientes') ||
    pathname.startsWith('/proveedores')
  ) return 'mercado';
  if (
    pathname.startsWith('/radar') ||
    pathname.startsWith('/logistica') ||
    pathname.startsWith('/equipo') ||
    pathname.startsWith('/facturacion') ||
    pathname.startsWith('/contabilidad')
  ) return 'gestion';
  return 'inicio';
}

export default function SupplierLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const shell = useShellContent();
  const label = (key: keyof typeof shell.labels, fallback: string) => shellLabel(shell, key, fallback);

  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'proveedor_admin') return <>{children}</>;

  const tabs = [
    { key: 'inicio', label: label('home', t('nav.home')), to: '/', icon: IconDashboard, end: true },
    { key: 'mercado', label: label('sales', t('nav.sales')), to: '/catalogo', icon: IconCatalog },
    { key: 'gestion', label: label('management', t('nav.management')), to: '/radar', icon: IconInventory },
  ] as const;

  const subnavMap: Record<string, Array<{ to: string; label: string; icon: any }>> = {
    mercado: [
      { to: '/catalogo', label: label('myCatalog', t('nav.my_catalog')), icon: IconCatalog },
      { to: '/pedidos', label: label('orders', t('nav.orders')), icon: IconOrders },
      { to: '/clientes', label: label('clients', t('nav.clients')), icon: IconTeam },
    ],
    gestion: [
      { to: '/radar', label: label('radar', t('nav.stock_radar')), icon: IconGps },
      { to: '/logistica', label: t('nav.deliveries'), icon: IconGps },
      { to: '/equipo', label: t('nav.driver_fleet'), icon: IconTeam },
      { to: '/facturacion', label: t('nav.billing'), icon: IconInvoice },
      { to: '/contabilidad', label: t('nav.accounting'), icon: IconAccounting },
    ],
  };

  const section = sectionFromPath(pathname);
  const subnav = subnavMap[section];
  const rootPaths = new Set(['/', '/catalogo', '/radar', '/ajustes']);
  const showBack = !rootPaths.has(pathname);
  const handleBack = () => {
    if (window.history.length > 1) navigate(-1);
    else navigate('/');
  };

  return (
    <div className="space-y-4">
      <div
        className="sm:hidden flex items-center justify-between gap-2 rounded-2xl px-3 py-2.5 text-white shadow-lg border border-white/10"
        style={{ background: 'linear-gradient(120deg, var(--shell-header-from, #1F7A5A), var(--shell-header-via, #2E9B6F), var(--shell-header-to, #26865F))', color: 'var(--shell-header-text, #FFFFFF)' }}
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
          <NotificationBell />
          <AccountMenu />
        </div>
      </div>

      {showBack && (
        <div className="hidden sm:flex">
          <button type="button" onClick={handleBack} className="x-btn inline-flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" />
            <span>{t('back')}</span>
          </button>
        </div>
      )}

      <nav className="x-shell-rail overflow-x-auto no-scrollbar">
        <div className="flex gap-1.5 min-w-max md:min-w-0 md:w-full md:justify-center">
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
          <aside className="w-full md:w-56 shrink-0">
            <div className="x-shell-rail sticky top-2 md:top-32">
              <nav className="x-shell-rail__nav flex flex-row md:flex-col gap-1.5 overflow-x-auto md:overflow-visible pb-1 md:pb-0 no-scrollbar">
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
