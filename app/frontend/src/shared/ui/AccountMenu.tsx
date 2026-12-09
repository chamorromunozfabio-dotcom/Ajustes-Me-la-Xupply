import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useShellContent } from '../context/ShellContext';
import { useLanguage } from '../context/LanguageContext';
import { shellLabel } from '../lib/shellContent';
import { roleDisplayName } from '../lib/dbLabels';
import { hasAdminAccess } from '../utils/permissions';
import { IconLogout, IconSettings } from './Icons';

function initials(name?: string | null, username?: string | null): string {
  const source = (name || username || '').trim();
  if (!source) return '?';
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * Menú de cuenta tipo Outlook: avatar en la barra superior.
 * Muestra el usuario y abre la página de Ajustes ("Mi cuenta") o cierra sesión.
 */
export default function AccountMenu({ showName = false }: { showName?: boolean }) {
  const { user, tenant, logout } = useAuth();
  const shell = useShellContent();
  const navigate = useNavigate();
  const { t } = useLanguage();

  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onMouseDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  if (!user) return null;

  const avatar = initials(user.name, user.username);
  const tenantName = tenant?.name && tenant.type !== 'platform' ? tenant.name : null;
  const settingsPath = hasAdminAccess(user) ? '/admin/ajustes' : '/ajustes';

  const handleLogout = () => {
    setOpen(false);
    logout();
    navigate('/login');
  };

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex h-9 items-center gap-2 rounded-full border border-white/25 bg-white/10 px-1 text-white shadow-sm backdrop-blur-sm transition hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 active:scale-95"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t('settings.profile_platform')}
        title={t('settings.profile_platform')}
      >
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white text-[10px] font-black text-[color:var(--shell-primary-dark,#0E7567)]">
          {avatar}
        </span>
        {showName ? (
          <span className="hidden min-w-0 pr-1 text-left leading-tight xl:block">
            <span className="block max-w-[140px] truncate text-[11px] font-bold">
              {user.name || user.username}
            </span>
            <span className="block max-w-[140px] truncate text-[10px] text-white/75">
              {roleDisplayName(user.role)}
            </span>
          </span>
        ) : null}
        <svg
          className={`mr-1 h-3 w-3 shrink-0 text-white/80 transition-transform ${open ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div
          role="menu"
          aria-label={t('settings.profile_platform')}
          className="absolute right-0 top-full z-50 mt-2 w-72 max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-700 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <div className="border-b border-slate-100 p-4 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <span
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-black text-white shadow-sm"
              style={{ background: 'linear-gradient(135deg, var(--shell-primary, #148F7C), var(--shell-primary-dark, #0E7567))' }}
            >
                {avatar}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-black text-slate-900 dark:text-white">
                  {user.name || user.username}
                </p>
                <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                  {roleDisplayName(user.role)}
                  {tenantName ? ` · ${tenantName}` : ''}
                </p>
              </div>
            </div>
          </div>

          <div className="p-2">
            <Link
              to={settingsPath}
              role="menuitem"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <IconSettings className="h-4 w-4 text-slate-500 dark:text-slate-400" />
              <span>{t('settings.profile_platform')}</span>
            </Link>

            {shell.visibility.showLogout ? (
              <div className="mt-1 border-t border-slate-100 pt-2 dark:border-slate-800">
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleLogout}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-bold text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
                >
                  <IconLogout className="h-4 w-4" />
                  <span>{shellLabel(shell, 'logout', t('nav.logout'))}</span>
                </button>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
