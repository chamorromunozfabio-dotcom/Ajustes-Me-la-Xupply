import { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import Modal from '../../../../shared/ui/Modal';
import { TeamFormState, TeamRoleOption, TeamUser } from '../types';
import {
  DOCUMENT_RULES,
  DOCUMENT_TYPES,
  DocumentType,
  handleDigitsOnlyKeyDown,
  handleDocumentKeyDown,
  sanitizeDigits,
  sanitizeDocumentInput,
} from '../../../../shared/utils/documentValidation';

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
  const docType = (DOCUMENT_TYPES.includes(form.document_type as DocumentType) ? form.document_type : 'CC') as DocumentType;
  const docRule = DOCUMENT_RULES[docType];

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
            <label className="x-label">{t('team.form.username')}</label>
            <input
              value={form.username}
              onChange={(e) => onChange({ username: e.target.value })}
              placeholder={t(isSupplier ? 'team.form.usernamePlaceholderDriver' : 'team.form.usernamePlaceholderEmployee')}
              className="x-input w-full"
              required
            />
          </div>
        )}

        <div>
          <label className="x-label">{t('team.form.fullName')}</label>
          <input
            value={form.name}
            onChange={(e) => onChange({ name: e.target.value })}
            placeholder={t('team.form.fullNamePlaceholder')}
            className="x-input w-full"
            required
          />
        </div>

        {!editingUser && (
          <div>
            <label className="x-label">{t('team.form.password')}</label>
            <input
              type="password"
              value={form.password}
              onChange={(e) => onChange({ password: e.target.value })}
              placeholder={t('team.form.passwordPlaceholder')}
              className="x-input w-full"
              required
              minLength={6}
            />
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="x-label">{t('team.form.phone')}</label>
            <input
              value={form.phone}
              onKeyDown={handleDigitsOnlyKeyDown}
              onChange={(e) => onChange({ phone: sanitizeDigits(e.target.value, 10) })}
              placeholder={t('team.form.phonePlaceholder')}
              inputMode="numeric"
              maxLength={10}
              className="x-input w-full"
            />
          </div>
          <div>
            <label className="x-label">{t('register.form.documentType')}</label>
            <select
              value={docType}
              onChange={(e) => {
                const nextType = e.target.value as DocumentType;
                onChange({
                  document_type: nextType,
                  document_number: sanitizeDocumentInput(nextType, form.document_number),
                });
              }}
              className="x-select w-full"
            >
              {DOCUMENT_TYPES.map((dt) => (
                <option key={dt} value={dt}>{dt}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="x-label">{t('register.form.repDocument')}</label>
            <input
              value={form.document_number}
              onKeyDown={(e) => handleDocumentKeyDown(docType, e)}
              onChange={(e) => onChange({ document_number: sanitizeDocumentInput(docType, e.target.value) })}
              inputMode={docRule.inputMode}
              maxLength={docRule.maxLength}
              className="x-input w-full"
            />
          </div>

          <div>
            <label className="x-label">{t('team.form.email')}</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => onChange({ email: e.target.value })}
              placeholder={t('team.form.emailPlaceholder')}
              className="x-input w-full"
            />
          </div>
        </div>

        {availableRoles.length > 1 ? (
          <div>
            <label className="x-label">{t('team.form.role')}</label>
            <select
              value={form.role_id}
              onChange={(e) => onChange({ role_id: Number(e.target.value) })}
              className="x-select w-full"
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
                <label className="x-label">{t('team.form.vehicleType')}</label>
                <select
                  value={form.vehicle_type}
                  onChange={(e) => onChange({ vehicle_type: e.target.value })}
                  className="x-select w-full"
                >
                  <option value="ninguno">{t('team.form.vehicleNone')}</option>
                  <option value="moto">{t('team.form.vehicleMoto')}</option>
                  <option value="camion">{t('team.form.vehicleCamion')}</option>
                  <option value="furgon">{t('team.form.vehicleFurgon')}</option>
                  <option value="camioneta">{t('team.form.vehicleCamioneta')}</option>
                </select>
              </div>

              <div>
                <label className="x-label">{t('team.form.plate')}</label>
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

        <div className="x-form-actions">
          <button
            type="submit"
            className="x-btn x-btn--primary flex-1 justify-center"
          >
            {editingUser ? t('common.action.saveChanges') : t('team.form.createButton')}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="x-btn flex-1 justify-center"
          >
            {t('common.action.cancel')}
          </button>
        </div>
      </form>
    </Modal>
  );
}
