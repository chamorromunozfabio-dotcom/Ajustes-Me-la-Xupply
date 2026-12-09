import { useTranslation } from 'react-i18next';
import { Pencil, Power } from 'lucide-react';
import { AdminUser } from '../types';
import { roleDisplayName } from '../../../shared/lib/dbLabels';

export default function UserCards({
  users,
  loading,
  onOpenForm,
  onToggleActive,
}: {
  users: AdminUser[];
  loading: boolean;
  onOpenForm: (user: AdminUser) => void;
  onToggleActive: (user: AdminUser) => void;
}) {
  const { t } = useTranslation('admin');

  return (
    <div className="grid grid-cols-1 gap-3 md:hidden">
      {loading ? (
        <div className="text-center py-8">{t('common.loading')}</div>
      ) : users.length === 0 ? (
        <div className="text-center py-8 text-slate-400 border border-dashed rounded-xl border-slate-300 dark:border-slate-700">{t('users.table.empty')}</div>
      ) : (
        users.map(u => {
          const toggleLabel = u.is_active ? t('common.deactivate') : t('common.activate');
          return (
            <div key={u.id} className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/50 shadow-sm">
              <div className="flex justify-between items-center gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="h-8 w-8 rounded-lg bg-brand/10 text-brand flex items-center justify-center font-bold text-xs uppercase shrink-0">
                    {u.name[0]}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-900 dark:text-white truncate">{u.name}</p>
                    <p className="text-[11px] text-slate-500 font-mono truncate">@{u.username} · {roleDisplayName(u.role_label)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    u.is_active ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400'
                  }`}>
                    {u.is_active ? t('common.active') : t('common.inactive')}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleActive(u)}
                    title={toggleLabel}
                    aria-label={toggleLabel}
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition ${
                      u.is_active
                        ? 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300'
                        : 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300'
                    }`}
                  >
                    <Power className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenForm(u)}
                    title={t('common.edit')}
                    aria-label={t('common.edit')}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 dark:border-[#223A36] dark:bg-[#172825] dark:text-[#EAF3F1]"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
