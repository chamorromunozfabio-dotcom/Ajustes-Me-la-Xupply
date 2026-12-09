import { useState, useEffect, FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Pencil, Power, Trash2 } from 'lucide-react';
import { api } from '../../../shared/api/client';
import Modal from '../../../shared/ui/Modal';
import ConfirmDialog from '../../../shared/ui/ConfirmDialog';
import { IconClose } from '../../../shared/ui/Icons';
import {
  roleDisplayName,
} from '../../../shared/lib/dbLabels';

interface Role {
  id: number;
  name: string;
  display_name: string;
  description: string | null;
  is_active: boolean;
  permissions_count?: number;
  created_at: string;
  updated_at: string;
}

interface Permission {
  id: number;
  name: string;
  description: string | null;
  roles_count?: string;
}

export default function RolesAdmin() {
  const { t } = useTranslation('admin');
  const [roles, setRoles] = useState<Role[]>([]);
  const [permissionsList, setPermissionsList] = useState<{ list: Permission[]; grouped: Record<string, Permission[]> }>({
    list: [],
    grouped: {},
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Modales / Confirmaciones
  const [showForm, setShowForm] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [confirmToggleRole, setConfirmToggleRole] = useState<Role | null>(null);

  // Formulario unificado Rol + Permisos
  const [form, setForm] = useState({ name: '', display_name: '', description: '' });
  const [rolePermissions, setRolePermissions] = useState<Set<number>>(new Set());
  const [loadingPerms, setLoadingPerms] = useState(false);

  useEffect(() => {
    void loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [r, p] = await Promise.all([
        api<Role[]>('/admin/roles'),
        api<{ list: Permission[]; grouped: Record<string, Permission[]> }>('/admin/permissions'),
      ]);
      setRoles(r);
      setPermissionsList(p);
    } catch (err: any) {
      setError(err.message || t('roles.error.load'));
    } finally {
      setLoading(false);
    }
  };

  const isProtected = (id: number) => id >= 1 && id <= 5;
  const isMainAdmin = (role: Role) => role.id === 1 || role.name === 'admin';

  const permByName = new Map(permissionsList.list.map((p) => [p.name, p]));

  const moduleSections = [
    {
      key: 'restaurant_ops',
      title: 'Operación Restaurante',
      rows: [
        { label: 'Dashboard', read: permByName.get('dashboard'), write: undefined },
        { label: 'Pedidos', read: permByName.get('pedidos'), write: permByName.get('pedidos:write') },
        { label: 'Inventario', read: permByName.get('inventario'), write: permByName.get('inventario:write') },
        { label: 'Proveedores', read: permByName.get('proveedores'), write: permByName.get('proveedores:write') },
        { label: 'Órdenes de compra', read: undefined, write: permByName.get('compras:write') },
        { label: 'Costeo de platos', read: permByName.get('costeo'), write: permByName.get('costeo:write') },
      ],
    },
    {
      key: 'supplier_ops',
      title: 'Operación Proveedor',
      rows: [
        { label: 'Dashboard proveedor', read: permByName.get('prov:dashboard'), write: undefined },
        { label: 'Inventario proveedor', read: permByName.get('prov:inventario'), write: permByName.get('prov:inventario:write') },
        { label: 'Precios proveedor', read: undefined, write: permByName.get('prov:precios') },
        { label: 'Logística', read: permByName.get('prov:logistica'), write: undefined },
        { label: 'Seguimiento GPS', read: permByName.get('prov:gps'), write: undefined },
      ],
    },
    {
      key: 'finance',
      title: 'Finanzas',
      rows: [
        { label: 'Contabilidad', read: permByName.get('contabilidad'), write: permByName.get('contabilidad:write') },
        { label: 'Facturación', read: permByName.get('facturacion'), write: permByName.get('facturacion:write') },
      ],
    },
    {
      key: 'platform',
      title: 'Plataforma',
      rows: [
        { label: 'Verificaciones', read: permByName.get('verificacion'), write: permByName.get('verificacion:write') },
        { label: 'Analítica y KPIs', read: permByName.get('analytics'), write: undefined },
        { label: 'Contenido (CMS)', read: undefined, write: permByName.get('content:write') },
        { label: 'Configuración Admin', read: undefined, write: permByName.get('config') },
      ],
    },
  ];

  const handleOpenForm = async (role?: Role) => {
    setError('');
    setSuccess('');
    setRolePermissions(new Set());
    if (role) {
      setEditingRole(role);
      setForm({
        name: role.name,
        display_name: role.display_name,
        description: role.description || '',
      });
      setShowForm(true);
      if (!isMainAdmin(role)) {
        setLoadingPerms(true);
        try {
          const currentPerms = await api<number[]>(`/admin/roles/${role.id}/permissions`);
          setRolePermissions(new Set(currentPerms));
        } catch (err: any) {
          setError(err.message || t('roles.error.load_permissions'));
        } finally {
          setLoadingPerms(false);
        }
      }
    } else {
      setEditingRole(null);
      setForm({ name: '', display_name: '', description: '' });
      setShowForm(true);
    }
  };

  const handleTogglePermission = (id: number) => {
    setRolePermissions((prev) => {
      const updated = new Set(prev);
      if (updated.has(id)) updated.delete(id);
      else updated.add(id);
      return updated;
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim().toLowerCase(),
        display_name: form.display_name.trim(),
        description: form.description.trim() || null,
      };

      let targetRoleId: number;
      if (editingRole) {
        await api(`/admin/roles/${editingRole.id}`, { method: 'PUT', body: JSON.stringify(payload) });
        targetRoleId = editingRole.id;
      } else {
        const created = await api<{ id: number }>('/admin/roles', { method: 'POST', body: JSON.stringify(payload) });
        targetRoleId = created.id;
      }

      if (!editingRole || !isMainAdmin(editingRole)) {
        await api(`/admin/roles/${targetRoleId}/permissions`, {
          method: 'PUT',
          body: JSON.stringify({ permissions: Array.from(rolePermissions) }),
        });
      }

      setSuccess(editingRole ? t('roles.success.updated') : t('roles.success.created'));
      setShowForm(false);
      await loadData();
    } catch (err: any) {
      setError(err.message || t('roles.error.save'));
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async () => {
    if (!confirmToggleRole) return;
    setError('');
    setSuccess('');
    try {
      const action = confirmToggleRole.is_active ? 'deactivate' : 'activate';
      await api(`/admin/roles/${confirmToggleRole.id}/${action}`, { method: 'PATCH' });
      setSuccess(t('roles.success.updated'));
      await loadData();
    } catch (err: any) {
      setError(err.message || t('roles.error.save'));
    } finally {
      setConfirmToggleRole(null);
    }
  };

  const handleDelete = async () => {
    if (!confirmDeleteId) return;
    setError('');
    setSuccess('');
    try {
      await api(`/admin/roles/${confirmDeleteId}`, { method: 'DELETE' });
      setSuccess(t('roles.success.deleted'));
      await loadData();
    } catch (err: any) {
      setError(err.message || t('roles.error.delete'));
    } finally {
      setConfirmDeleteId(null);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 p-4 sm:p-6 space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-white">{t('roles.title')}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{t('roles.subtitle')}</p>
        </div>
        <button
          type="button"
          onClick={() => void handleOpenForm()}
          className="rounded-xl bg-brand px-4 py-2 font-bold text-white shadow-sm hover:bg-brand-dark transition shrink-0"
        >
          {t('roles.new')}
        </button>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 dark:bg-rose-900/30 border border-rose-200 dark:border-rose-800 p-3 text-sm text-rose-700 dark:text-rose-400 flex items-center justify-between">
          <span>{error}</span>
          <button type="button" onClick={() => setError('')}><IconClose className="w-4 h-4" /></button>
        </div>
      )}
      {success && (
        <div className="rounded-xl bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800 p-3 text-sm text-emerald-700 dark:text-emerald-400 flex items-center justify-between">
          <span>{success}</span>
          <button type="button" onClick={() => setSuccess('')}><IconClose className="w-4 h-4" /></button>
        </div>
      )}

      {/* Tabla Desktop */}
      <div className="hidden md:block overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
        <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
          <thead className="bg-slate-50 dark:bg-slate-800/50 text-xs uppercase font-extrabold text-slate-500 border-b border-slate-200 dark:border-slate-700">
            <tr>
              <th className="px-4 py-3">{t('common.role')}</th>
              <th className="px-4 py-3 text-center">{t('common.status')}</th>
              <th className="px-4 py-3 text-right">{t('common.actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {loading ? (
              <tr><td colSpan={3} className="text-center py-8">{t('roles.loading')}</td></tr>
            ) : roles.length === 0 ? (
              <tr><td colSpan={3} className="text-center py-8 text-slate-400">{t('common.no_description')}</td></tr>
            ) : (
              roles.map((r) => {
                const toggleLabel = r.is_active ? t('common.deactivate') : t('common.activate');
                const adminLocked = isMainAdmin(r);
                return (
                  <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                    <td className="px-4 py-3">
                      <span className="font-bold text-slate-900 dark:text-white">{roleDisplayName(r.display_name)}</span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold ${
                          r.is_active
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400'
                            : 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400'
                        }`}
                      >
                        {r.is_active ? t('common.active') : t('common.inactive')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setConfirmToggleRole(r)}
                          disabled={adminLocked}
                          title={toggleLabel}
                          aria-label={toggleLabel}
                          className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition disabled:opacity-35 disabled:cursor-not-allowed ${
                            r.is_active
                              ? 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300 dark:hover:bg-amber-500/20'
                              : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300 dark:hover:bg-emerald-500/20'
                          }`}
                        >
                          <Power className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleOpenForm(r)}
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

      {/* Tarjetas Mobile */}
      <div className="grid grid-cols-1 gap-3 md:hidden">
        {loading ? (
          <div className="text-center py-8 text-slate-400">{t('roles.loading')}</div>
        ) : (
          roles.map((r) => {
            const toggleLabel = r.is_active ? t('common.deactivate') : t('common.activate');
            const adminLocked = isMainAdmin(r);
            return (
              <div
                key={r.id}
                className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/50 shadow-sm"
              >
                <div className="flex justify-between items-center gap-3">
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-900 dark:text-white truncate">
                      {roleDisplayName(r.display_name)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        r.is_active
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400'
                          : 'bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400'
                      }`}
                    >
                      {r.is_active ? t('common.active') : t('common.inactive')}
                    </span>
                    <button
                      type="button"
                      onClick={() => setConfirmToggleRole(r)}
                      disabled={adminLocked}
                      title={toggleLabel}
                      aria-label={toggleLabel}
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition disabled:opacity-35 ${
                        r.is_active
                          ? 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300'
                          : 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300'
                      }`}
                    >
                      <Power className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleOpenForm(r)}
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

      {/* Modal unificado Rol + Permisos */}
      {showForm && (
        <Modal
          title={
            editingRole
              ? t('roles.form.edit_title', { name: roleDisplayName(editingRole.display_name) })
              : t('roles.form.new_title')
          }
          onClose={() => setShowForm(false)}
          maxWidth="max-w-4xl"
        >
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 block">
                  {t('roles.form.identifier_label')}
                </label>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                  disabled={editingRole ? isProtected(editingRole.id) : false}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm disabled:opacity-50 dark:text-white"
                  placeholder={t('roles.form.identifier_placeholder')}
                />
                {editingRole && isProtected(editingRole.id) && (
                  <p className="text-[10px] text-orange-500 mt-1">{t('roles.form.identifier_locked')}</p>
                )}
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 block">
                  {t('roles.form.display_name_label')}
                </label>
                <input
                  value={form.display_name}
                  onChange={(e) => setForm({ ...form, display_name: e.target.value })}
                  required
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm dark:text-white"
                  placeholder={t('roles.form.display_name_placeholder')}
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 block">
                {t('common.description')}
              </label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={2}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm dark:text-white"
              />
            </div>

            {/* Permisos integrados dentro del modal del rol */}
            <div className="border-t border-slate-200 dark:border-slate-700 pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {t('roles.card.view_permissions')}
                </h3>
                {(!editingRole || !isMainAdmin(editingRole)) && (
                  <span className="text-xs font-bold text-slate-500">
                    {t('roles.perms.selected_count', { count: rolePermissions.size })}
                  </span>
                )}
              </div>

              {editingRole && isMainAdmin(editingRole) ? (
                <div className="p-5 text-center bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl">
                  <h4 className="text-sm font-black text-blue-800 dark:text-blue-300 mb-1">
                    {t('roles.perms.full_access_title')}
                  </h4>
                  <p className="text-xs text-blue-600 dark:text-blue-400">{t('roles.perms.full_access_body')}</p>
                </div>
              ) : loadingPerms ? (
                <p className="text-sm text-slate-400 py-4 text-center">{t('common.loading')}</p>
              ) : (
                <div className="max-h-[45vh] overflow-y-auto pr-1 grid grid-cols-1 lg:grid-cols-2 gap-3 items-start">
                  {moduleSections.map((sec) => {
                    const visibleRows = sec.rows.filter((r) => r.read || r.write);
                    if (!visibleRows.length) return null;
                    return (
                      <div
                        key={sec.key}
                        className="overflow-hidden rounded-xl border border-slate-200 dark:border-[#223A36] bg-white dark:bg-[#111E1C]"
                      >
                        <div className="bg-slate-50 dark:bg-[#172825] px-3.5 py-2 border-b border-slate-200 dark:border-[#223A36]">
                          <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-700 dark:text-[#EAF3F1]">
                            {sec.title}
                          </h4>
                        </div>
                        <table className="w-full text-left text-xs">
                          <thead className="border-b border-slate-100 dark:border-[#223A36] text-[10px] uppercase text-slate-400 dark:text-[#97B1AC]">
                            <tr>
                              <th className="px-3.5 py-2">{t('roles.perms.module')}</th>
                              <th className="px-2 py-2 text-center w-20">{t('roles.perms.read')}</th>
                              <th className="px-2 py-2 text-center w-20">{t('roles.perms.write')}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-[#223A36]">
                            {visibleRows.map((row) => (
                              <tr key={row.label} className="hover:bg-slate-50 dark:hover:bg-[#172825]/60">
                                <td className="px-3.5 py-2.5 font-semibold text-slate-800 dark:text-[#EAF3F1]">
                                  {row.label}
                                </td>
                                <td className="px-2 py-2.5 text-center">
                                  {row.read ? (
                                    <input
                                      type="checkbox"
                                      checked={rolePermissions.has(row.read.id)}
                                      onChange={() => handleTogglePermission(row.read!.id)}
                                      aria-label={`${row.label} - ${t('roles.perms.read')}`}
                                      className="h-4 w-4 rounded text-brand focus:ring-brand accent-brand cursor-pointer"
                                    />
                                  ) : (
                                    <span className="text-slate-300 dark:text-slate-600">—</span>
                                  )}
                                </td>
                                <td className="px-2 py-2.5 text-center">
                                  {row.write ? (
                                    <input
                                      type="checkbox"
                                      checked={rolePermissions.has(row.write.id)}
                                      onChange={() => handleTogglePermission(row.write!.id)}
                                      aria-label={`${row.label} - ${t('roles.perms.write')}`}
                                      className="h-4 w-4 rounded text-brand focus:ring-brand accent-brand cursor-pointer"
                                    />
                                  ) : (
                                    <span className="text-slate-300 dark:text-slate-600">—</span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className={`x-form-actions ${editingRole && !isProtected(editingRole.id) ? 'x-form-actions--split' : ''}`}>
              {editingRole && !isProtected(editingRole.id) && (
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    setConfirmDeleteId(editingRole.id);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm font-bold text-rose-700 transition hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>{t('common.delete')}</span>
                </button>
              )}
              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 text-sm font-semibold rounded-xl text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/5"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 text-sm font-bold text-white bg-brand hover:bg-brand-dark rounded-xl disabled:opacity-50"
                >
                  {saving ? t('common.saving') : t('common.save')}
                </button>
              </div>
            </div>
          </form>
        </Modal>
      )}

      <ConfirmDialog
        isOpen={!!confirmToggleRole}
        title={confirmToggleRole?.is_active ? t('common.deactivate') : t('common.activate')}
        message={
          confirmToggleRole
            ? `${confirmToggleRole.is_active ? t('common.deactivate') : t('common.activate')}: ${roleDisplayName(
                confirmToggleRole.display_name
              )}`
            : ''
        }
        confirmText={confirmToggleRole?.is_active ? t('common.deactivate') : t('common.activate')}
        onConfirm={handleToggleActive}
        onCancel={() => setConfirmToggleRole(null)}
      />

      <ConfirmDialog
        isOpen={!!confirmDeleteId}
        title={t('roles.confirm.title')}
        message={t('roles.confirm.message')}
        isDestructive
        confirmText={t('roles.confirm.confirm')}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDeleteId(null)}
      />
    </div>
  );
}
