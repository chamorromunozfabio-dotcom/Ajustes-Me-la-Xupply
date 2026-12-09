import { useState, useEffect, FormEvent, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../../../shared/context/AuthContext';
import { api } from '../../../../shared/api/client';
import { confirmAction, errorMessage, toast } from '../../../../shared/utils/feedback';
import { IconClose } from '../../../../shared/ui/Icons';
import PasswordResetModal from '../../../../shared/ui/PasswordResetModal';
import { roleDisplayName } from '../../../../shared/lib/dbLabels';
import { DocumentType, validateDocumentNumber } from '../../../../shared/utils/documentValidation';
import { TeamFormState, TeamRoleOption, TeamUser } from '../types';
import TeamFilters from '../components/TeamFilters';
import TeamUserFormModal from '../components/TeamUserFormModal';
import MobileUserCards from '../components/MobileUserCards';
import DesktopUserTable from '../components/DesktopUserTable';

const RESTAURANT_ROLES: TeamRoleOption[] = [];

const SUPPLIER_ROLES: TeamRoleOption[] = [
  { id: 5, name: 'domiciliario', label: 'team.role.deliveryLabel' },
];

export default function TeamManagement() {
  const { t } = useTranslation('identity');
  const { user } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState<TeamUser[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<TeamUser | null>(null);

  const isSupplier = user?.role === 'proveedor_admin';
  const defaultRoleId = isSupplier ? 5 : 0;

  const [form, setForm] = useState<TeamFormState>({
    username: '',
    password: '',
    name: '',
    email: '',
    phone: '',
    document_type: 'CC',
    document_number: '',
    role_id: defaultRoleId,
    vehicle_type: 'ninguno',
    vehicle_plate: '',
  });
  const [passwordUser, setPasswordUser] = useState<TeamUser | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(true);

  // Filtros dinÃ¡micos
  const [activeTab, setActiveTab] = useState<'todos' | 'activos' | 'inactivos'>('todos');
  const [searchQuery, setSearchQuery] = useState('');

  const availableRoles = isSupplier ? SUPPLIER_ROLES : RESTAURANT_ROLES;

  const loadUsers = async () => {
    try {
      const data = await api<TeamUser[]>('/users');
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    const cleanDoc = form.document_number.trim();
    if (cleanDoc) {
      const docErrKey = validateDocumentNumber((form.document_type || 'CC') as DocumentType, cleanDoc);
      if (docErrKey) {
        setError(t(docErrKey));
        return;
      }
    }
    try {
      if (editingUser) {
        await api(`/users/${editingUser.id}`, {
          method: 'PUT',
          body: JSON.stringify({
            name: form.name.trim(),
            email: form.email.trim() || null,
            phone: form.phone.trim() || null,
            document_type: cleanDoc ? form.document_type || 'CC' : null,
            document_number: cleanDoc || null,
            role_id: Number(form.role_id),
            vehicle_type: isSupplier && form.vehicle_type !== 'ninguno' ? form.vehicle_type : null,
            vehicle_plate: isSupplier ? form.vehicle_plate.trim().toUpperCase() || null : null,
          }),
        });
        setSuccessMsg(t('team.updated'));
      } else {
        await api('/users', {
          method: 'POST',
          body: JSON.stringify({
            username: form.username.trim(),
            password: form.password,
            name: form.name.trim(),
            email: form.email.trim() || null,
            phone: form.phone.trim() || null,
            document_type: cleanDoc ? form.document_type || 'CC' : null,
            document_number: cleanDoc || null,
            role_id: Number(form.role_id),
            vehicle_type: isSupplier && form.vehicle_type !== 'ninguno' ? form.vehicle_type : null,
            vehicle_plate: isSupplier ? form.vehicle_plate.trim().toUpperCase() || null : null,
          }),
        });
        setSuccessMsg(isSupplier ? t('team.created.driver') : t('team.created.employee'));
      }
      setShowForm(false);
      setEditingUser(null);
      setForm({
        username: '',
        password: '',
        name: '',
        email: '',
        phone: '',
        document_type: 'CC',
        document_number: '',
        role_id: defaultRoleId,
        vehicle_type: 'ninguno',
        vehicle_plate: '',
      });
      loadUsers();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const handleEdit = (u: TeamUser) => {
    setEditingUser(u);
    setForm({
      username: u.username,
      password: '',
      name: u.name,
      email: u.email || '',
      phone: u.phone || '',
      document_type: u.document_type || 'CC',
      document_number: u.document_number || '',
      role_id: u.role_id || defaultRoleId,
      vehicle_type: u.vehicle_type || 'ninguno',
      vehicle_plate: u.vehicle_plate || '',
    });
    setShowForm(true);
  };

  const handleDeactivate = async (u: TeamUser) => {
    const action = t(u.is_active ? 'common.action.deactivateVerb' : 'common.action.activateVerb');
    if (!(await confirmAction({ title: u.is_active ? t('team.confirm.titleDeactivate') : t('team.confirm.titleActivate'), message: t('team.confirm.message', { action }), confirmText: u.is_active ? t('common.action.deactivate') : t('common.action.activate'), destructive: u.is_active }))) return;
    try {
      await api(`/users/${u.id}/${u.is_active ? 'deactivate' : 'activate'}`, { method: 'PATCH' });
      loadUsers();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const handleResetPassword = (user: TeamUser) => {
    setPasswordUser(user);
    setNewPassword('');
  };

  const submitResetPassword = async () => {
    if (!passwordUser) return;
    if (newPassword.length < 8) {
      toast(t('team.passwordValidation'), 'error');
      return;
    }
    setSavingPassword(true);
    try {
      await api(`/users/${passwordUser.id}/password`, {
        method: 'PATCH',
        body: JSON.stringify({ password: newPassword }),
      });
      toast(t('team.passwordUpdated', { name: passwordUser.name }), 'success');
      setPasswordUser(null);
      setNewPassword('');
    } catch (err) {
      toast(errorMessage(err), 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  // Filtrado segÃºn pestaÃ±a y bÃºsqueda
  const filteredUsers = useMemo(() => {
    let list = users;
    if (activeTab === 'activos') list = list.filter((u) => u.is_active);
    else if (activeTab === 'inactivos') list = list.filter((u) => !u.is_active);

    if (!searchQuery.trim()) return list;

    const q = searchQuery.toLowerCase().trim();
    return list.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q) ||
        (u.phone && u.phone.includes(q)) ||
        (u.email && u.email.toLowerCase().includes(q)) ||
        (u.role_label && roleDisplayName(u.role_label).toLowerCase().includes(q))
    );
  }, [users, activeTab, searchQuery]);

  if (loading) return <div className="p-12 text-center text-slate-500 font-medium">{t('team.loading')}</div>;

  return (
    <div className="space-y-5">
      {/* Cabecera Principal */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-slate-800 tracking-tight flex items-center gap-2">
            <svg className="w-6 h-6 text-brand" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
            <span>{isSupplier ? t('team.title.supplier') : t('team.title.restaurant')}</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            {isSupplier ? t('team.subtitle.supplier') : t('team.subtitle.restaurant')}
          </p>
        </div>
        <button
          onClick={() => {
            setShowForm(true);
            setEditingUser(null);
            setForm({
              username: '',
              password: '',
              name: '',
              email: '',
              phone: '',
              document_type: 'CC',
              document_number: '',
              role_id: defaultRoleId,
              vehicle_type: 'ninguno',
              vehicle_plate: '',
            });
          }}
          className="rounded-xl bg-brand px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-brand-dark active:scale-95 transition flex items-center gap-1.5"
        >
          <span>+</span> {isSupplier ? t('team.create.driver') : t('team.create.employee')}
        </button>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-sm text-rose-700 flex items-center justify-between">
          <span className="flex items-center gap-2">
            <svg className="w-4 h-4 text-rose-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {error}
          </span>
          <button onClick={() => setError('')} className="text-rose-500 hover:text-rose-700 p-1" aria-label={t('common.action.close')}>
            <IconClose className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {successMsg && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-sm text-emerald-700 flex items-center justify-between">
          <span className="flex items-center gap-2">
            <svg className="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            {successMsg}
          </span>
          <button onClick={() => setSuccessMsg('')} className="text-emerald-500 hover:text-emerald-700 p-1" aria-label={t('common.action.close')}>
            <IconClose className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* PestaÃ±as de Filtrado y Buscador DinÃ¡mico */}
      <TeamFilters
        activeTab={activeTab}
        onTabChange={setActiveTab}
        users={users}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      {/* Modal de Crear / Editar Usuario */}
      {showForm && (
        <TeamUserFormModal
          form={form}
          editingUser={editingUser}
          isSupplier={isSupplier}
          availableRoles={availableRoles}
          onChange={(patch) => setForm((prev) => ({ ...prev, ...patch }))}
          onClose={() => {
            setShowForm(false);
            setEditingUser(null);
          }}
          onSubmit={handleSubmit}
        />
      )}

      {/* Vista MÃ³vil: Tarjetas Responsivas (Especial para Android) */}
      <MobileUserCards
        users={filteredUsers}
        onEdit={handleEdit}
        onResetPassword={handleResetPassword}
        onDeactivate={handleDeactivate}
        onOpenLogistics={() => navigate('/logistica')}
      />

      {/* Vista Desktop: Tabla DinÃ¡mica */}
      <DesktopUserTable
        users={filteredUsers}
        onEdit={handleEdit}
        onResetPassword={handleResetPassword}
        onDeactivate={handleDeactivate}
        onOpenLogistics={() => navigate('/logistica')}
      />
      {passwordUser && (
        <PasswordResetModal
          name={passwordUser.name}
          password={newPassword}
          saving={savingPassword}
          description={t('team.resetDescription')}
          onPasswordChange={setNewPassword}
          onClose={() => {
            setPasswordUser(null);
            setNewPassword('');
          }}
          onSubmit={() => void submitResetPassword()}
        />
      )}
    </div>
  );
}
