import { toast } from '../../../../shared/utils/feedback';
import { useState, useEffect, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { api } from '../../../../shared/api/client';
import { useAuth } from '../../../../shared/context/AuthContext';
import { useNotifications } from '../../../../shared/context/NotificationContext';

export default function MyProfile() {
  const { t } = useTranslation(['identity', 'common']);
  const { user } = useAuth();
  const navigate = useNavigate();
  const handleBack = () => {
    if (window.history.length > 1) navigate(-1);
    else navigate('/ajustes');
  };
  const { push } = useNotifications();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [form, setForm] = useState({
    name: '',
    nit: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    department: '',
    category: '',
    description: '',
    logo_url: '',
    cover_url: '',
  });

  const isSupplier = user?.role === 'proveedor_admin';
  const endpoint = isSupplier ? '/suppliers/me' : '/restaurants/me';

  useEffect(() => {
    api(endpoint)
      .then((data: any) => {
        setForm({
          name: data.name || '',
          nit: data.nit || '',
          phone: data.phone || '',
          email: data.email || '',
          address: data.address || '',
          city: data.city || '',
          department: data.department || '',
          category: data.category || '',
          description: data.description || '',
          logo_url: data.logo_url || '',
          cover_url: data.cover_url || '',
        });
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [endpoint]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api(endpoint, {
        method: 'PUT',
        body: JSON.stringify(form),
      });
      push({ message: t('profile.updated'), at: new Date().toISOString() });
      if (localStorage.getItem('xupply_new_user')) {
        localStorage.removeItem('xupply_new_user');
        navigate(user?.role === 'gerente' ? '/gestion/inventario' : '/inventario');
      }
    } catch (err) {
      toast((err as Error).message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const isNewUser = !!localStorage.getItem('xupply_new_user');

  if (loading) return <div className="p-12 text-center text-slate-500 font-medium">{t('profile.loading')}</div>;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <button type="button" onClick={handleBack} className="x-btn inline-flex items-center gap-2">
          <ArrowLeft className="h-4 w-4" />
          <span>{t('back', { ns: 'common' })}</span>
        </button>
      </div>

      {isNewUser && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-2xl flex items-start gap-4 shadow-sm animate-in fade-in slide-in-from-top-4">
          <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center shrink-0">
            <span className="text-xl">🎉</span>
          </div>
          <div>
            <h2 className="font-black text-lg">{t('profile.welcomeTitle')}</h2>
            <p className="text-sm font-medium mt-1 opacity-90">
              {t('profile.welcomeText')}
            </p>
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">{t('profile.title')}</h1>
          <p className="text-sm text-slate-500 mt-1">
            {t('profile.subtitle', { type: t(isSupplier ? 'profile.type.supplier' : 'profile.type.restaurant') })}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1.5">{t('profile.businessName')}</label>
              <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} required className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:ring-2 focus:ring-brand/30 outline-none transition" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1.5">{t('profile.nit')}</label>
              <input value={form.nit} onChange={e => setForm({...form, nit: e.target.value})} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:ring-2 focus:ring-brand/30 outline-none transition" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1.5">{t('profile.phone')}</label>
              <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:ring-2 focus:ring-brand/30 outline-none transition" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1.5">{t('profile.email')}</label>
              <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:ring-2 focus:ring-brand/30 outline-none transition" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1.5">{t('profile.address')}</label>
              <input value={form.address} onChange={e => setForm({...form, address: e.target.value})} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:ring-2 focus:ring-brand/30 outline-none transition" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1.5">{t('profile.city')}</label>
              <input value={form.city} onChange={e => setForm({...form, city: e.target.value})} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:ring-2 focus:ring-brand/30 outline-none transition" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1.5">{t('profile.category')}</label>
              <input value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:ring-2 focus:ring-brand/30 outline-none transition" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1.5">{t('profile.description')}</label>
              <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={3} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:ring-2 focus:ring-brand/30 outline-none transition resize-none" placeholder={t('profile.descriptionPlaceholder')} />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1.5">{t('profile.logoUrl')}</label>
              <input value={form.logo_url} onChange={e => setForm({...form, logo_url: e.target.value})} placeholder="https://..." className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:ring-2 focus:ring-brand/30 outline-none transition" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1.5">{t('profile.coverUrl')}</label>
              <input value={form.cover_url} onChange={e => setForm({...form, cover_url: e.target.value})} placeholder="https://..." className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm focus:ring-2 focus:ring-brand/30 outline-none transition" />
            </div>
          </div>
          
          <div className="pt-6 border-t border-slate-200 dark:border-slate-800 flex justify-end">
            <button type="submit" disabled={saving} className="bg-brand hover:bg-brand-dark active:scale-95 text-white font-bold py-3 px-8 rounded-xl shadow-lg shadow-brand/20 transition-all disabled:opacity-70 disabled:cursor-not-allowed">
              {saving ? t('profile.saving') : (isNewUser ? t('profile.saveAndContinue') : t('common.action.saveChanges'))}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
