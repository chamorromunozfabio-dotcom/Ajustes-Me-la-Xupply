import { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import Modal from '../../../../shared/ui/Modal';
import { TeamFormState, TeamRoleOption, TeamUser } from '../types';

export default function TeamUserFormModal({
  form,
  editingUser,
  isSupplier,
  availableRoles,
  onChange,
  onClose,
  onSubmit,
}: {
  form: TeamFormState;
  editingUser: TeamUser | null;
  isSupplier: boolean;
  availableRoles: TeamRoleOption[];
  onChange: (patch: Partial<TeamFormState>) => void;
  onClose: () => void;
  onSubmit: (event: FormEvent) => void;
}) {
  const { t } = useTranslation('identity');
  const roleLabel = t(isSupplier ? 'common.role.delivery' : 'common.role.employee');

  return (
    <Modal
      title={
        editingUser
          ? t('team.form.editTitle', { role: roleLabel, name: editingUser.name })
          : t('team.form.createTitle', { role: roleLabel })
      }
      onClose={onClose}
    >
      <form onSubmit={onSubmit} className="space-y-3.5">
        {!editingUser && (
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">{t('team.form.username')}</label>
            <input
              value={form.username}
              onChange={(e) => onChange({ username: e.target.value })}
              placeholder={t(isSupplier ? 'team.form.usernamePlaceholderDriver' : 'team.form.usernamePlaceholderEmployee')}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30"
              required
            />
          </div>
        )}

        <div>
          <label className="mb-1 block text-xs font-bold text-slate-700">{t('team.form.fullName')}</label>
          <input
            value={form.name}
            onChange={(e) => onChange({ name: e.target.value })}
            placeholder={t('team.form.fullNamePlaceholder')}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30"
            required
          />
        </div>

        {!editingUser && (
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">{t('team.form.password')}</label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => onChange({ password: e.target.value })}
              placeholder={t('team.form.passwordPlaceholder')}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30"
              required
              minLength={6}
            />
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">{t('team.form.phone')}</label>
            <input
              value={form.phone}
              onChange={(e) => onChange({ phone: e.target.value })}
              placeholder={t('team.form.phonePlaceholder')}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">{t('team.form.email')}</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => onChange({ email: e.target.value })}
              placeholder={t('team.form.emailPlaceholder')}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30"
            />
          </div>
        </div>

        {availableRoles.length > 1 ? (
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">{t('team.form.role')}</label>
            <select
              value={form.role_id}
              onChange={(e) => onChange({ role_id: Number(e.target.value) })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 bg-white"
            >
              {availableRoles.map((r) => (
                <option key={r.id} value={r.id}>
                  {t(r.label)}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div className="rounded-xl bg-slate-50 p-2.5 border border-slate-200">
            <span className="text-xs text-slate-500 font-semibold block">{t('team.form.assignedRole')}</span>
            <span className="text-xs font-bold text-slate-800">{availableRoles[0] ? t(availableRoles[0].label) : ''}</span>
          </div>
        )}

        {/* Asignación de Vehículo (Sólo para Proveedores / Domiciliarios) */}
        {isSupplier && (
          <div className="pt-2.5 border-t border-slate-200 space-y-2">
            <p className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <svg className="w-4 h-4 text-brand" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
              </svg>
              <span>{t('team.form.vehicleSection')}</span>
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">{t('team.form.vehicleType')}</label>
                <select
                  value={form.vehicle_type}
                  onChange={(e) => onChange({ vehicle_type: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand/30 bg-white"
                >
                  <option value="ninguno">{t('team.form.vehicleNone')}</option>
                  <option value="moto">{t('team.form.vehicleMoto')}</option>
                  <option value="camion">{t('team.form.vehicleCamion')}</option>
                  <option value="furgon">{t('team.form.vehicleFurgon')}</option>
                  <option value="camioneta">{t('team.form.vehicleCamioneta')}</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">{t('team.form.plate')}</label>
                <input
                  value={form.vehicle_plate}
                  onChange={(e) => onChange({ vehicle_plate: e.target.value.toUpperCase() })}
                  placeholder={t('team.form.platePlaceholder')}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-brand/30"
                />
              </div>
            </div>
          </div>
        )}

        <div className="flex gap-2 pt-3 border-t border-slate-200">
          <button
            type="submit"
            className="flex-1 rounded-xl bg-brand py-2.5 text-sm font-bold text-white hover:bg-brand-dark active:scale-95 transition shadow-sm"
          >
            {editingUser ? t('common.action.saveChanges') : t('team.form.createButton')}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl border border-slate-300 bg-slate-100 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-200 transition"
          >
            {t('common.action.cancel')}
          </button>
        </div>
      </form>
    </Modal>
  );
}
