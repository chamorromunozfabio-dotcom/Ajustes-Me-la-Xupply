import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { roleDisplayName } from '../lib/dbLabels';

function homeForRole(role?: string): { to: string; labelKey: string } {
  if (role === 'tecnico') return { to: '/admin/contenido/resumen', labelKey: 'accessDenied.home.content' };
  if (role === 'admin' || role === 'verificador') return { to: '/admin', labelKey: 'accessDenied.home.admin' };
  if (role === 'domiciliario') return { to: '/repartidor', labelKey: 'accessDenied.home.driver' };
  return { to: '/', labelKey: 'accessDenied.home.panel' };
}

export default function AccessDenied() {
  const { t } = useTranslation('ui');
  const { user } = useAuth();
  const navigate = useNavigate();
  const home = homeForRole(user?.role);
  const roleLabel = user?.role ? ` (${roleDisplayName(user.role)})` : '';

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300">
        <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 9v2m0 4h.01M5 19h14a2 2 0 001.84-2.75L13.74 4a2 2 0 00-3.48 0L3.16 16.25A2 2 0 005 19z"
          />
        </svg>
      </div>
      <h1 className="mt-4 text-2xl font-black tracking-tight text-slate-900 dark:text-white">{t('accessDenied.title')}</h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
        {t('accessDenied.description', { role: roleLabel })}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        <Link
          to={home.to}
          className="rounded-2xl bg-brand px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-brand-dark active:scale-95"
        >
          {t(home.labelKey)}
        </Link>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="rounded-2xl border border-slate-300 bg-white px-5 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          {t('accessDenied.back')}
        </button>
      </div>
    </div>
  );
}
