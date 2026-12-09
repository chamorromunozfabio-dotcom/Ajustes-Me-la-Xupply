import { useState, useEffect, FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '../../../shared/api/client';
import { IconClose } from '../../../shared/ui/Icons';
import ConfirmDialog from '../../../shared/ui/ConfirmDialog';
import { AdminUser, AdminUserFormState, Role } from '../types';
import UserFilters from '../components/UserFilters';
import UsersTable from '../components/UsersTable';
import UserCards from '../components/UserCards';
import UserPagination from '../components/UserPagination';
import UserFormModal from '../components/UserFormModal';
import { DocumentType, sanitizeDocumentInput, validateDocumentNumber } from '../../../shared/utils/documentValidation';

export default function UsuariosAdmin() {
  const { t } = useTranslation('admin');
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  
  // Estados UI
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Estados Tabla y Filtros
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filterRole, setFilterRole] = useState<string>('');
  const [filterActive, setFilterActive] = useState<string>('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  // Modales
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);
  
  // Confirmaciones
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [confirmToggleId, setConfirmToggleId] = useState<AdminUser | null>(null);

  // Form
  const [form, setForm] = useState<AdminUserFormState>({
    username: '',
    password: '',
    name: '',
    email: '',
    phone: '',
    document_type: 'CC',
    document_number: '',
    role_id: 1,
    vehicle_type: 'ninguno',
    vehicle_plate: ''
  });

  const selectedRole = roles.find((r) => r.id === Number(form.role_id));

  // Efecto Debounce para búsqueda
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1); // reset page on search
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  // Carga inicial
  useEffect(() => {
    loadCatalogs();
  }, []);

  // Carga de tabla dependiente de filtros
  useEffect(() => {
    loadUsers();
  }, [debouncedSearch, filterRole, filterActive, page]);

  const loadCatalogs = async () => {
    try {
      const r = await api<Role[]>('/admin/roles');
      setRoles(r);
    } catch (err: any) {
      setError(err.message || t('users.error.load_catalogs'));
    }
  };

  const loadUsers = async () => {
    setLoading(true);
    try {
      let url = `/admin/users?page=${page}&limit=10`;
      if (debouncedSearch) url += `&q=${encodeURIComponent(debouncedSearch)}`;
      if (filterRole) url += `&role_id=${filterRole}`;
      if (filterActive) url += `&is_active=${filterActive}`;

      const res = await api<{data: AdminUser[], meta: any}>(url);
      setUsers(res.data);
      setTotalPages(res.meta.pages);
      setTotalRecords(res.meta.total);
    } catch (err: any) {
      setError(err.message || t('users.error.load_users'));
    } finally {
      setLoading(false);
    }
  };

  const handleOpenForm = (user?: AdminUser) => {
    setError('');
    setSuccess('');
    if (user) {
      setEditingUser(user);
      setForm({
        username: user.username,
        password: '', // Solo se usa si se quiere cambiar, pero mejor otro botón
        name: user.name,
        email: user.email || '',
        phone: user.phone || '',
        document_type: user.document_type || 'CC',
        document_number: user.document_number || '',
        role_id: user.role_id,
        vehicle_type: user.vehicle_type || 'ninguno',
        vehicle_plate: user.vehicle_plate || ''
      });
    } else {
      setEditingUser(null);
      setForm({
        username: '',
        password: '',
        name: '',
        email: '',
        phone: '',
        document_type: 'CC',
        document_number: '',
        role_id: roles.find(r => r.name === 'verificador')?.id || roles.find(r => r.name === 'admin')?.id || 1,
        vehicle_type: 'ninguno',
        vehicle_plate: ''
      });
    }
    setShowForm(true);
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;

    if (name === 'role_id') {
      setForm((prev) => ({ ...prev, role_id: Number(value) }));
      return;
    }

    if (name === 'document_type') {
      const nextType = value as DocumentType;
      setForm((prev) => ({
        ...prev,
        document_type: nextType,
        document_number: sanitizeDocumentInput(nextType, prev.document_number),
      }));
      return;
    }

    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    const nextPassword = form.password.trim();
    if (editingUser && nextPassword && nextPassword.length < 8) {
      setError(t('users.error.password_short'));
      return;
    }
    const isDriver = selectedRole?.name === 'domiciliario';
    const docNumberClean = form.document_number.trim();
    if (docNumberClean) {
      const docErrKey = validateDocumentNumber((form.document_type || 'CC') as DocumentType, docNumberClean);
      if (docErrKey) {
        setError(t(docErrKey, { ns: 'identity' }));
        return;
      }
    }
    try {
      const payload: any = {
        name: form.name.trim(),
        email: form.email.trim() || null,
        phone: form.phone.trim() || null,
        document_type: docNumberClean ? form.document_type || 'CC' : null,
        document_number: docNumberClean || null,
        role_id: Number(form.role_id),
        vehicle_type: isDriver && form.vehicle_type !== 'ninguno' ? form.vehicle_type : null,
        vehicle_plate: isDriver ? form.vehicle_plate.trim().toUpperCase() || null : null
      };

      if (editingUser) {
        await api(`/admin/users/${editingUser.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
        if (nextPassword) {
          await api(`/admin/users/${editingUser.id}/password`, {
            method: 'PATCH',
            body: JSON.stringify({ password: nextPassword }),
          });
        }
        setSuccess(t('users.success.updated'));
      } else {
        payload.username = form.username.trim();
        payload.password = form.password;
        await api('/admin/users', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        setSuccess(t('users.success.created'));
      }
      setShowForm(false);
      loadUsers();
    } catch (err: any) {
      setError(err.message || t('users.error.save'));
    }
  };

  const handleDelete = async () => {
    if (!confirmDeleteId) return;
    setError('');
    setSuccess('');
    try {
      await api(`/admin/users/${confirmDeleteId}`, { method: 'DELETE' });
      setSuccess(t('users.success.deleted'));
      loadUsers();
    } catch (err: any) {
      setError(err.message || t('users.error.delete'));
    } finally {
      setConfirmDeleteId(null);
    }
  };

  const handleToggleActive = async () => {
    if (!confirmToggleId) return;
    setError('');
    setSuccess('');
    try {
      const action = confirmToggleId.is_active ? 'deactivate' : 'activate';
      await api(`/admin/users/${confirmToggleId.id}/${action}`, { method: 'PATCH' });
      setSuccess(t('users.success.toggled', {
        action: confirmToggleId.is_active ? t('common.deactivated') : t('common.activated'),
      }));
      loadUsers();
    } catch (err: any) {
      setError(err.message || t('users.error.toggle'));
    } finally {
      setConfirmToggleId(null);
    }
  };

  // Ayudante para nombre de comercio
  const getBusinessName = (u: AdminUser) => {
    if (u.restaurant_id) return u.restaurant_name || t('users.tenant.restaurant', { id: u.restaurant_id });
    if (u.supplier_id) return u.supplier_name || t('users.tenant.supplier', { id: u.supplier_id });
    return t('users.tenant.platform');
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-4 sm:p-6 space-y-4 sm:space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-white flex items-center gap-2">
            {t('users.title')}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{t('users.subtitle', { count: totalRecords })}</p>
        </div>
        <button
          onClick={() => handleOpenForm()}
          className="rounded-xl bg-brand px-4 py-2 font-bold text-white shadow-sm hover:bg-brand-dark transition shrink-0"
        >
          {t('users.new')}
        </button>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 dark:bg-rose-900/30 border border-rose-200 dark:border-rose-800 p-3 text-sm text-rose-700 dark:text-rose-400 flex items-center justify-between">
          <span>{error}</span>
          <button onClick={() => setError('')}><IconClose className="w-4 h-4" /></button>
        </div>
      )}

      {success && (
        <div className="rounded-xl bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800 p-3 text-sm text-emerald-700 dark:text-emerald-400 flex items-center justify-between">
          <span>{success}</span>
          <button onClick={() => setSuccess('')}><IconClose className="w-4 h-4" /></button>
        </div>
      )}

      {/* Filtros */}
      <UserFilters
        search={search}
        onSearchChange={setSearch}
        filterRole={filterRole}
        onFilterRoleChange={setFilterRole}
        roles={roles}
        filterActive={filterActive}
        onFilterActiveChange={setFilterActive}
      />

      {/* Tabla (Desktop) */}
      <UsersTable
        users={users}
        loading={loading}
        businessNameOf={getBusinessName}
        onOpenForm={handleOpenForm}
        onToggleActive={setConfirmToggleId}
      />

      {/* Tarjetas Mobile */}
      <UserCards
        users={users}
        loading={loading}
        onOpenForm={handleOpenForm}
        onToggleActive={setConfirmToggleId}
      />

      {/* Paginación */}
      {totalPages > 1 && (
        <UserPagination page={page} totalPages={totalPages} onPageChange={setPage} />
      )}

      {/* Modal Formulario */}
      {showForm && (
        <UserFormModal
          form={form}
          editingUser={editingUser}
          roles={roles}
          selectedRole={selectedRole}
          onChange={handleFormChange}
          onClose={() => setShowForm(false)}
          onSubmit={handleSubmit}
          onDelete={setConfirmDeleteId}
        />
      )}

      {/* ConfirmDialogs */}
      <ConfirmDialog
        isOpen={!!confirmDeleteId}
        title={t('users.confirm.delete_title')}
        message={t('users.confirm.delete_message')}
        isDestructive
        confirmText={t('users.confirm.delete_confirm')}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDeleteId(null)}
      />

      <ConfirmDialog
        isOpen={!!confirmToggleId}
        title={confirmToggleId?.is_active ? t('users.confirm.deactivate_title') : t('users.confirm.activate_title')}
        message={
          confirmToggleId?.is_active
            ? t('users.confirm.deactivate_message', { name: confirmToggleId.name })
            : t('users.confirm.activate_message', { name: confirmToggleId?.name ?? '' })
        }
        confirmText={confirmToggleId?.is_active ? t('users.confirm.deactivate_confirm') : t('users.confirm.activate_confirm')}
        onConfirm={handleToggleActive}
        onCancel={() => setConfirmToggleId(null)}
      />
    </div>
  );
}
