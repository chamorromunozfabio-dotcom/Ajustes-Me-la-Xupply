import { useEffect, useId, useState, type ComponentType } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { roleDisplayName } from '../lib/dbLabels';
import { hasAdminAccess } from '../utils/permissions';
import { IconLogout, IconSettings } from './Icons';

export interface ShellNavItem {
  to: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  end?: boolean;
  key?: string;
}

interface ShellMobileNavProps {
  items: readonly ShellNavItem[];
  subitems?: readonly ShellNavItem[];
  activeKey?: string;
}

function isRouteMatch(pathname: string, to: string, end?: boolean): boolean {
  if (end) return pathname === to;
  return pathname === to || pathname.startsWith(`${to}/`);
}

function initials(name?: string | null, username?: string | null): string {
  const source = (name || username || '').trim();
  if (!source) return '?';
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function ShellMobileNav({ items, subitems, activeKey }: ShellMobileNavProps) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, tenant, logout } = useAuth();
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const drawerId = useId();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const activeMain =
    items.find((item) => (activeKey ? item.key === activeKey : isRouteMatch(pathname, item.to, item.end))) ?? items[0];

  const avatar = initials(user?.name, user?.username);
  const tenantName = tenant?.name && tenant.type !== 'platform' ? tenant.name : null;
  const settingsPath = user && hasAdminAccess(user) ? '/admin/ajustes' : '/ajustes';

  const handleLogout = () => {
    setOpen(false);
    logout();
    navigate('/login');
  };

  const drawer =
    open && typeof document !== 'undefined'
      ? createPortal(
          <div className="fixed inset-0 z-[100] md:hidden" role="dialog" aria-modal="true" aria-labelledby={drawerId}>
            <div
              className="fixed inset-0 bg-black/55 backdrop-blur-[2px]"
              onClick={() => setOpen(false)}
              aria-hidden="true"
            />
            <aside className="fixed inset-y-0 right-0 z-10 flex w-[min(84vw,320px)] flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-[#223A36] dark:bg-[#111E1C]">
              {/* Cabecera del drawer */}
              <div
                className="flex items-center justify-between gap-3 px-4 py-3.5 text-white"
                style={{
                  background:
                    'linear-gradient(120deg, var(--shell-header-from, #0C6A5D), var(--shell-header-via, #148F7C), var(--shell-header-to, #107A6B))',
                  color: 'var(--shell-header-text, #FFFFFF)',
                }}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/15">
                    <Menu className="h-4 w-4" />
                  </span>
                  <span id={drawerId} className="truncate text-sm font-extrabold tracking-tight">
                    {t('nav.menu')}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label={t('common.close') || 'Cerrar'}
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/15 transition hover:bg-white/25 active:scale-95"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Perfil / Cuenta */}
              {user && (
                <div className="border-b border-slate-200/80 px-4 py-3.5 dark:border-[#223A36]">
                  <div className="flex items-center gap-3">
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-black text-white shadow-sm"
                      style={{
                        background: 'linear-gradient(135deg, var(--shell-primary, #148F7C), var(--shell-primary-dark, #0E7567))',
                      }}
                    >
                      {avatar}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-extrabold text-slate-900 dark:text-[#EAF3F1]">
                        {user.name || user.username}
                      </p>
                      <p className="truncate text-[11px] text-slate-500 dark:text-[#97B1AC]">
                        {roleDisplayName(user.role)}
                        {tenantName ? ` · ${tenantName}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <Link
                      to={settingsPath}
                      onClick={() => setOpen(false)}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100 dark:border-[#223A36] dark:bg-[#172825] dark:text-[#EAF3F1] dark:hover:bg-[#1D322E]"
                    >
                      <IconSettings className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{t('settings.profile_platform')}</span>
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20"
                      title={t('nav.logout')}
                      aria-label={t('nav.logout')}
                    >
                      <IconLogout className="h-3.5 w-3.5 shrink-0" />
                      <span>{t('nav.logout')}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Navegación */}
              <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-3" aria-label={t('nav.menu')}>
                <div className="flex flex-col gap-1">
                  {items.map((item) => {
                    const active = activeKey ? activeKey === item.key : isRouteMatch(pathname, item.to, item.end);
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.end}
                        onClick={() => setOpen(false)}
                        className={`x-shell-rail-link flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                          active
                            ? 'bg-brand text-white shadow-sm'
                            : 'text-slate-700 dark:text-[#EAF3F1] hover:bg-slate-100 dark:hover:bg-[#172825]'
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{item.label}</span>
                      </NavLink>
                    );
                  })}
                </div>

                {subitems && subitems.length > 0 && (
                  <div className="border-t border-slate-200/80 pt-3 dark:border-[#223A36]">
                    {activeMain && (
                      <p className="px-3 pb-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 dark:text-[#97B1AC]">
                        {activeMain.label}
                      </p>
                    )}
                    <div className="flex flex-col gap-1">
                      {subitems.map((item) => (
                        <NavLink
                          key={item.to}
                          to={item.to}
                          end={item.end}
                          onClick={() => setOpen(false)}
                          className={({ isActive }) =>
                            `x-shell-rail-link flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                              isActive
                                ? 'bg-brand text-white shadow-sm'
                                : 'text-slate-600 dark:text-[#C6DAD6] hover:bg-slate-100 dark:hover:bg-[#172825]'
                            }`
                          }
                        >
                          <item.icon className="h-4 w-4 shrink-0" />
                          <span className="truncate">{item.label}</span>
                        </NavLink>
                      ))}
                    </div>
                  </div>
                )}
              </nav>
            </aside>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls={drawerId}
        aria-label={t('nav.menu')}
        title={t('nav.menu')}
        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/15 text-white transition hover:bg-white/25 active:scale-95"
      >
        <Menu className="h-4 w-4" />
      </button>
      {drawer}
    </>
  );
}
