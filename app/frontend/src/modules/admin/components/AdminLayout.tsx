import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  AppWindow,
  ArrowLeft,
  BookOpen,
  Globe2,
  LayoutDashboard,
} from 'lucide-react';
import { useAuth } from '../../../shared/context/AuthContext';
import { useShellContent } from '../../../shared/context/ShellContext';
import { useLanguage } from '../../../shared/context/LanguageContext';
import NotificationBell from '../../../shared/ui/NotificationBell';
import ShellMobileNav from '../../../shared/ui/ShellMobileNav';
import { shellLabel } from '../../../shared/lib/shellContent';
import { IconDashboard, IconTeam, IconKey, IconDocument } from '../../../shared/ui/Icons';
import { hasAdminAccess, canManageContent, canVerifyAccounts } from '../../../shared/utils/permissions';

function IconShield({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.956 11.956 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  );
}

interface RailItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  end?: boolean;
}

export default function AdminLayout({ children }: { children?: React.ReactNode }) {
  const { user } = useAuth();
  const { t } = useLanguage();
  const shell = useShellContent();
  const label = (key: keyof typeof shell.labels, fallback: string) => shellLabel(shell, key, fallback);
  const navigate = useNavigate();
  const location = useLocation();
  
  if (!hasAdminAccess(user)) {
    return <div className="p-8 text-center text-rose-500 font-bold">{t('nav.access_denied')}</div>;
  }

  const canConfig = user?.role === 'admin' || !!user?.permissions?.includes('config');
  const canVerify = canVerifyAccounts(user);
  const canContent = canManageContent(user);
  const isTechnician = user?.role === 'tecnico';

  // El técnico vive del contenido: el rail ofrece su flujo completo en lugar
  // de un único enlace al editor.
  const technicianNav: RailItem[] = [
    { to: '/admin/contenido/resumen', label: t('nav.admin_content_overview'), end: true, icon: LayoutDashboard },
    { to: '/admin/contenido/landing', label: t('nav.admin_content_landing'), icon: Globe2 },
    { to: '/admin/contenido/app', label: t('nav.admin_content_app'), icon: AppWindow },
    { to: '/admin/contenido/guia', label: t('nav.admin_content_guide'), icon: BookOpen },
  ];

  const navItems: RailItem[] = isTechnician && canContent
    ? technicianNav
    : [
        ...(canConfig
          ? [
              { to: '/admin', label: label('activity', t('nav.admin_activity')), end: true, icon: IconDashboard },
              { to: '/admin/usuarios', label: label('users', t('nav.admin_users')), icon: IconTeam },
              { to: '/admin/roles', label: label('roles', t('nav.admin_roles')), icon: IconKey },
              { to: '/admin/comercios', label: label('stores', t('nav.admin_stores')), icon: IconTeam },
            ]
          : []),
        ...(canVerify
          ? [{ to: '/admin/verificaciones', label: label('verifications', t('nav.admin_verifications')), icon: IconShield }]
          : []),
        ...(canContent
          ? [{ to: '/admin/contenido', label: t('nav.admin_content'), icon: IconDocument }]
          : []),
      ];

  const rootPaths = new Set([
    '/admin',
    '/admin/verificaciones',
    '/admin/contenido',
    '/admin/contenido/resumen',
    '/admin/contenido/landing',
    '/admin/contenido/app',
    '/admin/contenido/guia',
    '/admin/ajustes',
  ]);
  const showBack = !rootPaths.has(location.pathname);
  const handleBack = () => {
    if (window.history.length > 1) navigate(-1);
    else navigate('/admin');
  };

  if (isTechnician && canContent) {
    return (
      <div className="flex flex-col gap-4 h-full">
        <div className="sticky top-14 z-20 rounded-2xl border border-slate-200/80 bg-white/95 p-2 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
          <p className="mb-1.5 text-center text-[10px] font-extrabold uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500">
            {t('nav.admin_content_panel')}
          </p>
          <nav
            className="flex flex-wrap items-center justify-center gap-1 sm:gap-2"
            aria-label={t('nav.admin_content_panel')}
          >
            {technicianNav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold transition ${
                    isActive
                      ? 'bg-brand text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`
                }
              >
                <item.icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <main className="flex-1 overflow-x-hidden min-h-[500px]">
          {children ?? <Outlet />}
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row gap-4 h-full">
      {/* Cabecera Móvil Fija con Menú Hamburguesa */}
      <div
        className="md:hidden sticky top-2 z-40 flex items-center justify-between gap-2 rounded-2xl px-3 py-2.5 text-white shadow-lg border border-white/10"
        style={{ background: 'linear-gradient(120deg, var(--shell-header-from, #2D616C), var(--shell-header-via, #3F7F8C), var(--shell-header-to, #356E79))', color: 'var(--shell-header-text, #FFFFFF)' }}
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
          <ShellMobileNav items={navItems} />
        </div>
      </div>

      {/* Navegación Lateral (Desktop) */}
      <aside className="hidden md:block w-64 shrink-0">
        <div className="x-shell-rail sticky top-20">
          <div className="x-shell-rail__head">
            <span className="x-shell-rail__glyph" />
            <h2 className="text-sm font-black uppercase tracking-wider text-slate-400 dark:text-slate-500">
              {canConfig ? t('nav.admin_control') : canVerify ? t('nav.admin_backoffice') : t('nav.admin_content_panel')}
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              {canConfig ? t('nav.admin_panel') : canVerify ? t('nav.admin_verify_accounts') : t('nav.admin_content_edit')}
            </p>
          </div>
          
          <nav className="x-shell-rail__nav flex flex-col gap-1.5">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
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

      {/* Contenido Principal */}
      <main className="flex-1 overflow-x-hidden min-h-[500px]">
        {showBack && (
          <div className="mb-3 hidden md:flex">
            <button type="button" onClick={handleBack} className="x-btn inline-flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              <span>{t('back')}</span>
            </button>
          </div>
        )}
        {children ?? <Outlet />}
      </main>
    </div>
  );
}
