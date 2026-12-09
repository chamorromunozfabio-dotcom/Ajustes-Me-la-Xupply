import { toast } from '../../../shared/utils/feedback';
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Eye, Pencil, Power } from 'lucide-react';
import Modal from '../../../shared/ui/Modal';
import { getCategoriesForBusiness } from '../../../shared/lib/businessCategories';
import { api } from '../../../shared/api/client';
import { IconSuppliers, IconTeam, IconDocument, IconDashboard } from '../../../shared/ui/Icons';
import { roleDisplayName } from '../../../shared/lib/dbLabels';

function IconRestaurant({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V10l-7-4-7 4v11h4v-6h6v6h4z" />
    </svg>
  );
}

export default function ComerciosAdmin() {
  const { t, i18n } = useTranslation('admin');
  const locale = i18n.language === 'en' ? 'en-US' : 'es-CO';
  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'restaurantes' | 'proveedores'>('restaurantes');
  const [selectedCommerce, setSelectedCommerce] = useState<{type: 'restaurant' | 'supplier', id: number} | null>(null);
  
  // Detalle
  const [detailData, setDetailData] = useState<any>(null);
  const [detailTab, setDetailTab] = useState<'info' | 'branches' | 'users' | 'catalog'>('info');

  // Modals
  const [showModal, setShowModal] = useState<string | null>(null); // 'restaurant', 'supplier', 'branch'
  const [editItem, setEditItem] = useState<any>(null);
  const [branchRestaurantId, setBranchRestaurantId] = useState<number | null>(null);

  useEffect(() => {
    fetchComercios();
  }, []);

  useEffect(() => {
    if (selectedCommerce) {
      fetchDetail();
    }
  }, [selectedCommerce]);

  const fetchComercios = async () => {
    setLoading(true);
    try {
      const [restRes, suppRes] = await Promise.all([
        api<any[]>('/admin/restaurants'),
        api<any[]>('/admin/suppliers'),
      ]);
      setRestaurants(restRes);
      setSuppliers(suppRes);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchDetail = async () => {
    if (!selectedCommerce) return;
    try {
      const res = await api(`/admin/comercios/${selectedCommerce.type}/${selectedCommerce.id}`);
      setDetailData(res);
    } catch (err) {
      console.error(err);
    }
  };

  const downloadCSV = (data: any[], filename: string) => {
    if (!data.length) return;
    const headers = Object.keys(data[0]).join(',');
    const rows = data.map(row => Object.values(row).map(val => `"${String(val ?? '').replace(/"/g, '""')}"`).join(','));
    const csv = [headers, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}.csv`;
    a.click();
  };

  const toggleStatus = async (type: 'restaurants' | 'suppliers' | 'branches', id: number, isActive: boolean) => {
    try {
      await api(`/admin/${type}/${id}/${isActive ? 'deactivate' : 'activate'}`, { method: 'PATCH' });
      fetchComercios();
      if (selectedCommerce) fetchDetail();
    } catch (err) {
      console.error(err);
      toast(t('stores.error.toggle_status'), 'error');
    }
  };

  const handleSave = async (e: any, type: string) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const body = Object.fromEntries(fd.entries());
    
    try {
      if (editItem?.id) {
        await api(`/admin/${type}/${editItem.id}`, { method: 'PUT', body: JSON.stringify(body) });
      } else {
        await api(`/admin/${type}`, { method: 'POST', body: JSON.stringify(body) });
      }
      setShowModal(null);
      setEditItem(null);
      fetchComercios();
      if (selectedCommerce) fetchDetail();
    } catch (err: any) {
      toast(err.message || t('stores.error.save'), 'error');
    }
  };

  // --- RENDERS ---

  if (selectedCommerce && detailData) {
    const profile = detailData.profile;
    const isRest = selectedCommerce.type === 'restaurant';
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => setSelectedCommerce(null)} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-full transition">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            </button>
            <div>
              <h1 className="text-2xl font-black text-slate-800 dark:text-white">{profile.name}</h1>
              <p className="text-sm text-slate-500">{t('stores.detail.nit_line', { nit: profile.nit, kind: isRest ? t('common.restaurant') : t('common.supplier') })}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <select 
              className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 text-sm outline-none"
              value={`${selectedCommerce.type}-${selectedCommerce.id}`}
              onChange={(e) => {
                const [commerceType, commerceId] = e.target.value.split('-');
                setSelectedCommerce({ type: commerceType as any, id: Number(commerceId) });
              }}
            >
              <optgroup label={t('common.restaurants')}>
                {restaurants.map(r => <option key={`r-${r.id}`} value={`restaurant-${r.id}`}>{r.name}</option>)}
              </optgroup>
              <optgroup label={t('common.suppliers')}>
                {suppliers.map(s => <option key={`s-${s.id}`} value={`supplier-${s.id}`}>{s.name}</option>)}
              </optgroup>
            </select>
          </div>
        </div>

        {/* MÃ©tricas Globales */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1">{t('stores.detail.total_orders')}</p>
            <p className="text-2xl font-black text-slate-800 dark:text-white">{detailData.metrics?.total_orders || 0}</p>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1">{t('stores.detail.gmv')}</p>
            <p className="text-2xl font-black text-brand">$ {Number(detailData.metrics?.gmv || 0).toLocaleString(locale)}</p>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
            <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1">{t('common.users')}</p>
            <p className="text-2xl font-black text-slate-800 dark:text-white">{detailData.users?.length || 0}</p>
          </div>
          {isRest && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
              <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mb-1">{t('common.branches')}</p>
              <p className="text-2xl font-black text-slate-800 dark:text-white">{detailData.branches?.length || 0}</p>
            </div>
          )}
        </div>

        {/* Tabs Detalle */}
        <div className="flex gap-4 border-b border-slate-200 dark:border-slate-800 overflow-x-auto">
          {['info', 'catalog', 'users', ...(isRest ? ['branches'] : [])].map(tabId => (
            <button
              key={tabId}
              onClick={() => setDetailTab(tabId as any)}
              className={`pb-2 px-1 font-bold text-sm uppercase ${detailTab === tabId ? 'border-b-2 border-brand text-brand' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'}`}
            >
              {tabId === 'info' ? t('stores.detail.tab_info') : tabId === 'catalog' ? (isRest ? t('stores.detail.menu') : t('stores.detail.products')) : tabId === 'users' ? t('common.users') : t('common.branches')}
            </button>
          ))}
        </div>

        {/* Contenido Tabs */}
        {detailTab === 'info' && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6">
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
               <div><p className="text-sm text-slate-500">{t('common.email')}</p><p className="font-semibold text-slate-800 dark:text-white">{profile.email || '-'}</p></div>
               <div><p className="text-sm text-slate-500">{t('common.phone')}</p><p className="font-semibold text-slate-800 dark:text-white">{profile.phone || '-'}</p></div>
               <div><p className="text-sm text-slate-500">{t('common.address')}</p><p className="font-semibold text-slate-800 dark:text-white">{profile.address || '-'} {profile.city ? `, ${profile.city}` : ''}</p></div>
               <div><p className="text-sm text-slate-500">{t('common.category')}</p><p className="font-semibold text-slate-800 dark:text-white">{profile.category || '-'}</p></div>
             </div>
          </div>
        )}

        {detailTab === 'branches' && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-6">
            <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
              <h3 className="font-bold">{t('common.branches')}</h3>
              <button onClick={() => { setBranchRestaurantId(profile.id); setEditItem(null); setShowModal('branches'); }} className="bg-brand text-white px-3 py-2 rounded-lg text-sm font-bold w-full sm:w-auto">{t('stores.branches.new')}</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="border-b border-slate-100 dark:border-slate-800">
                <tr><th>{t('common.name')}</th><th>{t('common.address')}</th><th>{t('common.phone')}</th><th>{t('stores.branches.main')}</th><th>{t('common.status')}</th><th>{t('common.actions')}</th></tr>
              </thead>
              <tbody>
                {detailData.branches?.map((b: any) => (
                  <tr key={b.id} className="border-b border-slate-50 dark:border-slate-800/50">
                    <td className="py-2">{b.name}</td>
                    <td>{b.address}</td>
                    <td>{b.phone}</td>
                    <td>{b.is_main ? t('common.yes') : t('common.no')}</td>
                    <td>{b.is_active ? t('stores.branches.active') : t('stores.branches.inactive')}</td>
                    <td>
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleStatus('branches', b.id, b.is_active)}
                          title={b.is_active ? t('common.deactivate') : t('common.activate')}
                          aria-label={b.is_active ? t('common.deactivate') : t('common.activate')}
                          className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition ${
                            b.is_active
                              ? 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300'
                              : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300'
                          }`}
                        >
                          <Power className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => { setEditItem(b); setShowModal('branches'); }}
                          title={t('common.edit')}
                          aria-label={t('common.edit')}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 transition hover:bg-slate-100 dark:border-[#223A36] dark:bg-[#172825] dark:text-[#EAF3F1]"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </div>
        )}
        
        {detailTab === 'catalog' && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-6">
            <h3 className="font-bold mb-4">{isRest ? t('stores.detail.menu') : t('stores.detail.products')}</h3>
            <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="border-b border-slate-100 dark:border-slate-800">
                <tr><th>{t('common.name')}</th><th>{t('common.category')}</th><th>{t('stores.catalog.price')}</th>{isRest ? null : <th>{t('stores.catalog.stock')}</th>}<th>{t('stores.catalog.unit')}</th><th>{t('common.status')}</th></tr>
              </thead>
              <tbody>
                {detailData.catalog?.map((c: any) => (
                  <tr key={c.id} className="border-b border-slate-50 dark:border-slate-800/50">
                    <td className="py-2">{c.name}</td>
                    <td>{c.category_name || c.category || '-'}</td>
                    <td>$ {Number(c.price_per_unit || c.price || 0).toLocaleString(locale)}</td>
                    {isRest ? null : <td>{c.stock_available}</td>}
                    <td>{c.unit || '-'}</td>
                    <td>{c.is_active ? t('common.active') : t('common.inactive')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </div>
        )}

        {detailTab === 'users' && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 sm:p-6">
            <h3 className="font-bold mb-4">{t('common.users')}</h3>
            <div className="overflow-x-auto">
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="border-b border-slate-100 dark:border-slate-800">
                <tr><th>{t('common.name')}</th><th>{t('common.email')}</th><th>{t('common.role')}</th><th>{t('common.status')}</th><th>{t('stores.users.last_login')}</th></tr>
              </thead>
              <tbody>
                {detailData.users?.map((u: any) => (
                  <tr key={u.id} className="border-b border-slate-50 dark:border-slate-800/50">
                    <td className="py-2">{u.name}</td>
                    <td>{u.email || '-'}</td>
                    <td>{roleDisplayName(u.role)}</td>
                    <td>{u.is_active ? t('common.active') : t('common.inactive')}</td>
                    <td>{u.last_login ? new Date(u.last_login).toLocaleString(locale) : '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </div>
        )}

        {/* Modal genÃ©rico para sucursal */}
        {showModal === 'branches' && (
          <Modal title={editItem?.id ? t('stores.branches.edit_title') : t('stores.branches.new_title')} onClose={() => { setShowModal(null); setEditItem(null); }} maxWidth="max-w-md">
            <form onSubmit={(e) => handleSave(e, 'branches')} className="space-y-4">
              <input type="hidden" name="restaurant_id" value={editItem?.restaurant_id || branchRestaurantId} />
              <div><label className="block text-sm mb-1">{t('common.name')}</label><input required name="name" defaultValue={editItem?.name} className="x-input w-full" /></div>
              <div><label className="block text-sm mb-1">{t('common.address')}</label><input name="address" defaultValue={editItem?.address} className="x-input w-full" /></div>
              <div><label className="block text-sm mb-1">{t('common.phone')}</label><input name="phone" defaultValue={editItem?.phone} className="x-input w-full" /></div>
              <div className="flex items-center gap-2">
                <input type="checkbox" name="is_main" defaultChecked={editItem?.is_main} id="is_main" value="true" />
                <label htmlFor="is_main" className="text-sm">{t('stores.branches.is_main')}</label>
              </div>
              <div className="x-form-actions">
                <button type="button" onClick={() => { setShowModal(null); setEditItem(null); }} className="x-btn">{t('common.cancel')}</button>
                <button type="submit" className="x-btn x-btn--primary">{t('common.save')}</button>
              </div>
            </form>
          </Modal>
        )}
      </div>
    );
  }

  // --- VISTA LISTA MAESTRA ---
  const list = activeTab === 'restaurantes' ? restaurants : suppliers;
  const currentEntityStr = activeTab === 'restaurantes' ? 'restaurants' : 'suppliers';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-end gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800 dark:text-white">{t('stores.title')}</h1>
          <p className="text-sm text-slate-500">{t('stores.subtitle')}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => downloadCSV(list, activeTab)} className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold shadow-sm hover:bg-slate-50 dark:hover:bg-slate-700 transition">
            {t('stores.export_csv')}
          </button>
          <button onClick={() => { setEditItem(null); setShowModal(currentEntityStr); }} className="px-4 py-2 bg-brand text-white rounded-xl text-sm font-bold shadow-sm hover:bg-brand/90 transition">
            {t('stores.new', { kind: activeTab === 'restaurantes' ? t('common.restaurant') : t('common.supplier') })}
          </button>
        </div>
      </div>

      <div className="flex gap-4 border-b border-slate-200 dark:border-slate-800">
        <button
          className={`pb-2 px-1 font-bold text-sm ${activeTab === 'restaurantes' ? 'border-b-2 border-brand text-brand' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
          onClick={() => setActiveTab('restaurantes')}
        >
          <span className="flex items-center gap-2"><IconRestaurant className="w-4 h-4" /> {t('stores.tab.restaurants', { count: restaurants.length })}</span>
        </button>
        <button
          className={`pb-2 px-1 font-bold text-sm ${activeTab === 'proveedores' ? 'border-b-2 border-emerald-500 text-emerald-500' : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
          onClick={() => setActiveTab('proveedores')}
        >
          <span className="flex items-center gap-2"><IconSuppliers className="w-4 h-4" /> {t('stores.tab.suppliers', { count: suppliers.length })}</span>
        </button>
      </div>

      {loading ? (
        <div className="p-8 text-center text-slate-500">{t('stores.loading')}</div>
      ) : (
        <div className="overflow-x-auto bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 text-xs uppercase text-slate-400 bg-slate-50 dark:bg-slate-800/50">
                <th className="py-3 px-4 font-semibold">{t('common.name')}</th>
                <th className="py-3 px-4 font-semibold">{t('common.nit')}</th>
                <th className="py-3 px-4 font-semibold">{t('stores.list.contact')}</th>
                <th className="py-3 px-4 font-semibold">{t('common.status')}</th>
                <th className="py-3 px-4 font-semibold text-right">{t('common.actions')}</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {list.map((c) => (
                <tr key={c.id} className="border-b border-slate-50 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                  <td className="py-3 px-4 font-bold text-slate-800 dark:text-white">
                    <div className="flex items-center gap-3">
                       <div className={`w-8 h-8 rounded flex items-center justify-center text-white text-xs ${activeTab === 'restaurantes' ? 'bg-brand' : 'bg-emerald-500'}`}>
                         {c.name.charAt(0)}
                       </div>
                       {c.name}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-slate-500 font-mono">{c.nit || '-'}</td>
                  <td className="py-3 px-4 text-slate-500">{c.phone || c.email || '-'}</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${c.is_active ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-400' : 'bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-400'}`}>
                      {c.is_active ? t('stores.list.active_upper') : t('stores.list.inactive_upper')}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleStatus(currentEntityStr, c.id, c.is_active)}
                        title={c.is_active ? t('common.deactivate') : t('common.activate')}
                        aria-label={c.is_active ? t('common.deactivate') : t('common.activate')}
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition ${
                          c.is_active
                            ? 'border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300 dark:hover:bg-amber-500/20'
                            : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300 dark:hover:bg-emerald-500/20'
                        }`}
                      >
                        <Power className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => { setEditItem(c); setShowModal(currentEntityStr); }}
                        title={t('common.edit')}
                        aria-label={t('common.edit')}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 transition hover:bg-slate-100 dark:border-[#223A36] dark:bg-[#172825] dark:text-[#EAF3F1] dark:hover:bg-[#1D322E]"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {list.length === 0 && (
                <tr><td colSpan={5} className="py-8 text-center text-slate-400">{t('common.no_records')}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Crear/Editar Restaurante/Proveedor */}
      {(showModal === 'restaurants' || showModal === 'suppliers') && (
        <Modal
          title={t('stores.form.modal_title', { action: editItem ? t('common.edit') : t('common.new'), kind: showModal === 'restaurants' ? t('common.restaurant') : t('common.supplier') })}
          onClose={() => { setShowModal(null); setEditItem(null); }}
          maxWidth="max-w-lg"
        >
          <form onSubmit={(e) => handleSave(e, showModal)} className="space-y-4">
            {editItem && (
              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5 dark:border-[#223A36] dark:bg-[#172825]">
                <button
                  type="button"
                  onClick={() => {
                    const entityType = showModal === 'restaurants' ? 'restaurant' : 'supplier';
                    const id = editItem.id;
                    setShowModal(null);
                    setEditItem(null);
                    setSelectedCommerce({ type: entityType, id });
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-[#223A36] dark:bg-[#111E1C] dark:text-[#EAF3F1] dark:hover:bg-[#1D322E]"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>{t('common.view')}</span>
                </button>
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-sm mb-1 text-slate-700 dark:text-slate-300">{t('stores.form.name_label')}</label>
                <input required name="name" defaultValue={editItem?.name} className="x-input w-full" />
              </div>
              <div>
                <label className="block text-sm mb-1 text-slate-700 dark:text-slate-300">{t('stores.form.nit_label')}</label>
                <input required name="nit" defaultValue={editItem?.nit} className="x-input w-full" />
              </div>
              <div>
                <label className="block text-sm mb-1 text-slate-700 dark:text-slate-300">{t('stores.form.category_label')}</label>
                <select
                  name="category"
                  defaultValue={editItem?.category || (showModal === 'restaurants' ? 'latino' : 'Abarrotes y General')}
                  className="x-select w-full"
                >
                  {getCategoriesForBusiness(showModal === 'restaurants' ? 'restaurant' : 'supplier', editItem?.category).map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm mb-1 text-slate-700 dark:text-slate-300">{t('stores.form.city_label')}</label>
                <input name="city" defaultValue={editItem?.city} className="x-input w-full" />
              </div>
              <div>
                <label className="block text-sm mb-1 text-slate-700 dark:text-slate-300">{t('stores.form.phone_label')}</label>
                <input name="phone" defaultValue={editItem?.phone} className="x-input w-full" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm mb-1 text-slate-700 dark:text-slate-300">{t('stores.form.email_label')}</label>
                <input type="email" name="email" defaultValue={editItem?.email} className="x-input w-full" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm mb-1 text-slate-700 dark:text-slate-300">{t('stores.form.address_label')}</label>
                <input name="address" defaultValue={editItem?.address} className="x-input w-full" />
              </div>
            </div>
            <div className="x-form-actions">
              <button type="button" onClick={() => { setShowModal(null); setEditItem(null); }} className="x-btn">{t('common.cancel')}</button>
              <button type="submit" className="x-btn x-btn--primary">{t('common.save')}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
