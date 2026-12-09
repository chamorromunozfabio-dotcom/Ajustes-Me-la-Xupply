import { useTranslation } from 'react-i18next';
import { Pencil, Power } from 'lucide-react';
import { AdminUser } from '../types';
import { roleDisplayName } from '../../../shared/lib/dbLabels';

export default function UsersTable({
  users,
  loading,
  businessNameOf,
  onOpenForm,
  onToggleActive,
}: {
  users: AdminUser[];
  loading: boolean;
  businessNameOf: (user: AdminUser) => string;
  onOpenForm: (user: AdminUser) => void;
  onToggleActive: (user: AdminUser) => void;
}) {
  const { t } = useTranslation('admin');

  return (
    <div className="hidden md:block overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
      <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
        <thead className="bg-slate-50 dark:bg-slate-800/50 text-xs uppercase font-extrabold text-slate-500 border-b border-slate-200 dark:border-slate-700">
          <tr>
            <th className="px-4 py-3">{t('common.user')}</th>
            <th className="px-4 py-3">{t('users.table.role_tenant')}</th>
            <th className="px-4 py-3 text-center">{t('common.status')}</th>
            <th className="px-4 py-3 text-right">{t('common.actions')}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {loading ? (
            <tr><td colSpan={4} className="text-center py-8">{t('common.loading')}</td></tr>
          ) : users.length === 0 ? (
            <tr><td colSpan={4} className="text-center py-8 text-slate-400">{t('users.table.empty')}</td></tr>
          ) : (
            users.map(u => {
              const toggleLabel = u.is_active ? t('common.deactivate') : t('common.activate');
              return (
                <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-brand/10 text-brand flex items-center justify-center font-bold text-xs uppercase shrink-0">
                        {u.name[0]}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">{u.name}</p>
                        <p className="text-xs text-slate-500 font-mono">@{u.username}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{roleDisplayName(u.role_label)}</p>
                    <p className="text-[11px] text-slate-500">{businessNameOf(u)}</p>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold ${
                      u.is_active ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400'
                      : 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400'
                    }`}>
                      {u.is_active ? t('common.active') : t('common.inactive')}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onToggleActive(u)}
                        title={toggleLabel}
                        aria-label={toggleLabel}
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition ${
                          u.is_active
                            ? 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300 dark:hover:bg-amber-500/20'
                            : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300 dark:hover:bg-emerald-500/20'
                        }`}
                      >
                        <Power className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenForm(u)}
                        title={t('common.edit')}
                        aria-label={t('common.edit')}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 transition hover:bg-slate-100 dark:border-[#223A36] dark:bg-[#172825] dark:text-[#EAF3F1] dark:hover:bg-[#1D322E]"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
