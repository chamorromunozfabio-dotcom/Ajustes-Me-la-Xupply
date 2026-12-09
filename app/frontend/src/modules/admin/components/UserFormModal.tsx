import { ChangeEvent, FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Building2, Trash2 } from 'lucide-react';
import Modal from '../../../shared/ui/Modal';
import { AdminUser, AdminUserFormState, Role } from '../types';
import { roleDisplayName } from '../../../shared/lib/dbLabels';
import {
  DOCUMENT_RULES,
  DOCUMENT_TYPES,
  DocumentType,
  handleDigitsOnlyKeyDown,
  handleDocumentKeyDown,
  sanitizeDigits,
  sanitizeDocumentInput,
} from '../../../shared/utils/documentValidation';

const PLATFORM_ROLES = new Set(['admin', 'verificador', 'tecnico']);

export default function UserFormModal({
  form,
  editingUser,
  roles,
  selectedRole,
  onChange,
  onClose,
  onSubmit,
  onDelete,
}: {
  form: AdminUserFormState;
  editingUser: AdminUser | null;
  roles: Role[];
  selectedRole?: Role;
  onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  onClose: () => void;
  onSubmit: (event: FormEvent) => void;
  onDelete?: (id: number) => void;
}) {
  const { t } = useTranslation('admin');

  const isDriver = selectedRole?.name === 'domiciliario';
  const isEditingOperational = Boolean(editingUser && !PLATFORM_ROLES.has(editingUser.role_name));
  const selectableRoles = isEditingOperational
    ? roles.filter((r) => r.id === editingUser?.role_id)
    : roles.filter((r) => PLATFORM_ROLES.has(r.name));

  const docType = (DOCUMENT_TYPES.includes(form.document_type as DocumentType) ? form.document_type : 'CC') as DocumentType;
  const docRule = DOCUMENT_RULES[docType];
  const profileTo = editingUser?.restaurant_id
    ? `/comercio/restaurant/${editingUser.restaurant_id}`
    : editingUser?.supplier_id
    ? `/comercio/supplier/${editingUser.supplier_id}`
    : null;

  return (
    <Modal
      title={editingUser ? t('users.form.edit_title', { name: editingUser.name }) : t('users.form.create_title')}
      onClose={onClose}
      maxWidth="max-w-2xl"
    >
      <form onSubmit={onSubmit} className="space-y-4">
        {editingUser && profileTo && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5 dark:border-[#223A36] dark:bg-[#172825]">
            <Link
              to={profileTo}
              onClick={onClose}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-[#223A36] dark:bg-[#111E1C] dark:text-[#EAF3F1] dark:hover:bg-[#1D322E]"
            >
              <Building2 className="h-3.5 w-3.5" />
              <span>{t('common.profile')}</span>
            </Link>
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 block">{t('users.form.username_label')}</label>
            <input
              name="username" value={form.username} onChange={onChange} required disabled={!!editingUser}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm disabled:bg-slate-100 dark:disabled:bg-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 block">
              {editingUser ? t('users.form.password_optional_label') : t('users.form.password_label')}
            </label>
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={onChange}
              required={!editingUser}
              minLength={form.password ? 8 : undefined}
              placeholder={editingUser ? '••••••••' : undefined}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm dark:text-white"
            />
            {editingUser && (
              <p className="mt-1 text-[11px] text-slate-400">{t('users.form.password_optional_hint')}</p>
            )}
          </div>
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
              name="role_id"
              value={form.role_id}
              onChange={onChange}
              required
              disabled={isEditingOperational}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm disabled:opacity-60 dark:text-white"
            >
              {selectableRoles.map(r => <option key={r.id} value={r.id}>{roleDisplayName(r.display_name)}</option>)}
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
              name="phone"
              value={form.phone}
              onKeyDown={handleDigitsOnlyKeyDown}
              onChange={(e) =>
                onChange({
                  ...e,
                  target: { ...e.target, name: 'phone', value: sanitizeDigits(e.target.value, 10) },
                } as ChangeEvent<HTMLInputElement>)
              }
              inputMode="numeric"
              maxLength={10}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm dark:text-white"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 block">{t('users.form.document_type_label')}</label>
            <select
              name="document_type"
              value={docType}
              onChange={onChange}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm dark:text-white"
            >
              {DOCUMENT_TYPES.map((dt) => (
                <option key={dt} value={dt}>{dt}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 block">{t('users.form.document_number_label')}</label>
            <input
              name="document_number"
              value={form.document_number}
              onKeyDown={(e) => handleDocumentKeyDown(docType, e)}
              onChange={(e) =>
                onChange({
                  ...e,
                  target: { ...e.target, name: 'document_number', value: sanitizeDocumentInput(docType, e.target.value) },
                } as ChangeEvent<HTMLInputElement>)
              }
              inputMode={docRule.inputMode}
              maxLength={docRule.maxLength}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm dark:text-white"
            />
          </div>
        </div>

        {/* Vehículo solo para domiciliarios */}
        {isDriver && (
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
        )}

        <div className={`x-form-actions ${editingUser && onDelete ? 'x-form-actions--split' : ''}`}>
          {editingUser && onDelete && (
            <button
              type="button"
              onClick={() => { onClose(); onDelete(editingUser.id); }}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm font-bold text-rose-700 transition hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20"
            >
              <Trash2 className="h-4 w-4" />
              <span>{t('common.delete')}</span>
            </button>
          )}
          <div className="flex items-center gap-2 ml-auto">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl dark:text-slate-300 dark:hover:bg-white/5">{t('common.cancel')}</button>
            <button type="submit" className="px-4 py-2 text-sm font-bold text-white bg-brand hover:bg-brand-dark rounded-xl">
              {editingUser ? t('common.save_changes') : t('users.form.create_title')}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
