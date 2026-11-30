import { ChangeEvent, FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import Modal from '../../../shared/ui/Modal';
import { AdminUser, AdminUserFormState, Role, RoleScope, TenantOpt } from '../types';
import { roleDisplayName } from '../../../shared/lib/dbLabels';

export default function UserFormModal({
  form,
  editingUser,
  roles,
  restaurants,
  branches,
  suppliers,
  roleScope,
  selectedRole,
  onChange,
  onClose,
  onSubmit,
}: {
  form: AdminUserFormState;
  editingUser: AdminUser | null;
  roles: Role[];
  restaurants: TenantOpt[];
  branches: TenantOpt[];
  suppliers: TenantOpt[];
  roleScope: RoleScope;
  selectedRole?: Role;
  onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  onClose: () => void;
  onSubmit: (event: FormEvent) => void;
}) {
  const { t } = useTranslation('admin');

  return (
    <Modal
      title={editingUser ? t('users.form.edit_title', { name: editingUser.name }) : t('users.form.create_title')}
      onClose={onClose}
      maxWidth="max-w-2xl"
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 block">{t('users.form.username_label')}</label>
            <input
              name="username" value={form.username} onChange={onChange} required disabled={!!editingUser}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm disabled:bg-slate-100 dark:disabled:bg-slate-900 dark:text-white"
            />
          </div>
          {!editingUser && (
            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 block">{t('users.form.password_label')}</label>
              <input
                name="password" type="password" value={form.password} onChange={onChange} required minLength={8}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm dark:text-white"
              />
            </div>
          )}
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 block">{t('users.form.name_label')}</label>
            <input
              name="name" value={form.name} onChange={onChange} required
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm dark:text-white"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 block">{t('users.form.role_label')}</label>
            <select
              name="role_id" value={form.role_id} onChange={onChange} required
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm dark:text-white"
            >
              {roles.map(r => <option key={r.id} value={r.id}>{roleDisplayName(r.display_name)}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 block">{t('users.form.email_label')}</label>
            <input
              name="email" type="email" value={form.email} onChange={onChange}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm dark:text-white"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 block">{t('users.form.phone_label')}</label>
            <input
              name="phone" value={form.phone} onChange={onChange}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm dark:text-white"
            />
          </div>
        </div>

        <div className="border-t border-slate-200 dark:border-slate-700 pt-4 mt-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">{t('users.form.tenant_title')}</h4>

          {roleScope === 'platform' ? (
            <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
              {selectedRole?.name === 'verificador'
                ? t('users.form.platform_verifier')
                : t('users.form.platform_generic')}
            </p>
          ) : (
            <div className={`grid grid-cols-1 gap-3 ${roleScope === 'restaurant' ? 'sm:grid-cols-2' : ''}`}>
              {roleScope === 'restaurant' && (
                <>
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1 block">{t('users.form.restaurant_label')}</label>
                    <select
                      name="restaurant_id" value={form.restaurant_id} onChange={onChange} required
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-1.5 text-xs dark:text-white"
                    >
                      <option value="">{t('users.form.restaurant_placeholder')}</option>
                      {restaurants.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1 block">{t('users.form.branch_label')}</label>
                    <select
                      name="branch_id" value={form.branch_id} onChange={onChange} disabled={!form.restaurant_id}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-1.5 text-xs disabled:opacity-50 dark:text-white"
                    >
                      <option value="">{t('users.form.branch_none')}</option>
                      {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                    </select>
                  </div>
                </>
              )}

              {roleScope === 'supplier' && (
                <div>
                  <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1 block">{t('users.form.supplier_label')}</label>
                  <select
                    name="supplier_id" value={form.supplier_id} onChange={onChange} required
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-1.5 text-xs dark:text-white"
                  >
                    <option value="">{t('users.form.supplier_placeholder')}</option>
                    {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Vehículos para domiciliarios/etc */}
        <div className="border-t border-slate-200 dark:border-slate-700 pt-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">{t('users.form.vehicle_title')}</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1 block">{t('users.form.vehicle_type_label')}</label>
              <select
                name="vehicle_type" value={form.vehicle_type} onChange={onChange}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-1.5 text-xs dark:text-white"
              >
                <option value="ninguno">{t('users.form.vehicle.none')}</option>
                <option value="moto">{t('users.form.vehicle.motorcycle')}</option>
                <option value="camion">{t('users.form.vehicle.truck')}</option>
                <option value="furgon">{t('users.form.vehicle.van')}</option>
                <option value="camioneta">{t('users.form.vehicle.pickup')}</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1 block">{t('users.form.vehicle_plate_label')}</label>
              <input
                name="vehicle_plate" value={form.vehicle_plate} onChange={onChange}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-1.5 text-xs uppercase dark:text-white"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl">{t('common.cancel')}</button>
          <button type="submit" className="px-4 py-2 text-sm font-bold text-white bg-brand hover:bg-brand-dark rounded-xl">
            {editingUser ? t('common.save_changes') : t('users.form.create_title')}
          </button>
        </div>
      </form>
    </Modal>
  );
}
