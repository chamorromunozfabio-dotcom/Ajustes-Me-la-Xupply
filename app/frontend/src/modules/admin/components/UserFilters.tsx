import { useTranslation } from 'react-i18next';
import { Role } from '../types';
import { roleDisplayName } from '../../../shared/lib/dbLabels';

export default function UserFilters({
  search,
  onSearchChange,
  filterRole,
  onFilterRoleChange,
  roles,
  filterActive,
  onFilterActiveChange,
}: {
  search: string;
  onSearchChange: (value: string) => void;
  filterRole: string;
  onFilterRoleChange: (value: string) => void;
  roles: Role[];
  filterActive: string;
  onFilterActiveChange: (value: string) => void;
}) {
  const { t } = useTranslation('admin');

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <input
        type="text"
        placeholder={t('users.filters.search_placeholder')}
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 dark:text-white"
      />
      <select
        value={filterRole}
        onChange={(e) => onFilterRoleChange(e.target.value)}
        className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 dark:text-white"
      >
        <option value="">{t('users.filters.any_role')}</option>
        {roles.map(r => <option key={r.id} value={r.id}>{roleDisplayName(r.display_name)}</option>)}
      </select>
      <select
        value={filterActive}
        onChange={(e) => onFilterActiveChange(e.target.value)}
        className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 dark:text-white"
      >
        <option value="">{t('users.filters.any_status')}</option>
        <option value="true">{t('users.filters.active')}</option>
        <option value="false">{t('users.filters.inactive')}</option>
      </select>
    </div>
  );
}
