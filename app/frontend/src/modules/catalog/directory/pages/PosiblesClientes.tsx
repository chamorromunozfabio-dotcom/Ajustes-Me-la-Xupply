import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Building2, MapPin, Search, Store, Users } from 'lucide-react';
import { api } from '../../../../shared/api/client';

interface Restaurant {
  id: number;
  name: string;
  category?: string;
  city?: string;
  is_active: boolean;
  logo_url?: string;
  description?: string;
}

export default function PosiblesClientes() {
  const { t } = useTranslation('directory');
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [city, setCity] = useState('');

  useEffect(() => {
    api<Restaurant[]>('/restaurants')
      .then(setRestaurants)
      .catch((err) => {
        console.error(err);
        api<Restaurant[]>('/admin/restaurants').then(setRestaurants).catch(console.error);
      })
      .finally(() => setLoading(false));
  }, []);

  const cities = useMemo(() => Array.from(new Set(restaurants.map((r) => r.city).filter(Boolean) as string[])).sort(), [restaurants]);
  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return restaurants.filter((r) => {
      if (city && r.city !== city) return false;
      if (!needle) return true;
      return [r.name, r.category, r.city, r.description].filter(Boolean).join(' ').toLowerCase().includes(needle);
    });
  }, [restaurants, q, city]);

  return (
    <div className="x-page space-y-5">
      <header className="x-card p-5 sm:p-6 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(480px 180px at 5% -30%, rgba(var(--shell-primary-rgb),.14), transparent 70%)' }} />
        <p className="text-[11px] font-extrabold uppercase tracking-[.12em] text-[var(--shell-primary-dark)] mb-1">{t('clients_eyebrow', { defaultValue: 'Ventas · Clientes' })}</p>
        <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-800 dark:text-white">{t('possible_clients_title')}</h2>
        <p className="text-sm text-slate-500 mt-1 max-w-2xl">{t('possible_clients_subtitle')}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="x-badge x-badge--primary"><Users className="w-3 h-3" /> {filtered.length} {t('clients_count', { defaultValue: 'clientes' })}</span>
          <span className="x-badge"><Building2 className="w-3 h-3" /> {cities.length} {t('cities_count', { defaultValue: 'ciudades' })}</span>
        </div>
      </header>

      <div className="x-card p-3 flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--shell-primary)]" />
          <label className="sr-only" htmlFor="clients-search">{t('search_clients', { defaultValue: 'Buscar clientes' })}</label>
          <input id="clients-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('search_clients_placeholder', { defaultValue: 'Buscar por nombre, categoría o ciudad…' })} className="x-input pl-9 w-full" />
        </div>
        <div className="relative sm:w-56">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--shell-primary)]" />
          <label className="sr-only" htmlFor="clients-city">{t('filter_city', { defaultValue: 'Ciudad' })}</label>
          <select id="clients-city" value={city} onChange={(e) => setCity(e.target.value)} className="x-select pl-9 w-full">
            <option value="">{t('all_cities', { defaultValue: 'Todas las ciudades' })}</option>
            {cities.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden>
          {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="x-skeleton h-44 rounded-xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((r) => (
            <article key={r.id} className="x-card x-card--hover p-5 flex flex-col">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-12 h-12 rounded-xl bg-[rgba(var(--shell-primary-rgb),.1)] overflow-hidden shrink-0 flex items-center justify-center font-black text-[var(--shell-primary-dark)] text-lg">
                  {r.logo_url ? <img src={r.logo_url} alt={r.name} className="w-full h-full object-cover" /> : (r.name || 'R')[0]}
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-slate-900 dark:text-white leading-tight truncate">{r.name}</h3>
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1"><Store className="w-3 h-3 shrink-0" />{r.category ?? t('fallback_category')}</p>
                  <p className="text-xs text-slate-400 flex items-center gap-1"><MapPin className="w-3 h-3 shrink-0" />{r.city ?? t('fallback_city')}</p>
                </div>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-4 line-clamp-2 flex-1">{r.description || t('no_description', { defaultValue: 'Restaurante registrado en Xupply.' })}</p>
              <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-800">
                <Link to={`/comercio/restaurant/${r.id}`} className="x-btn x-btn--primary x-btn--block justify-center">
                  {t('view_profile')}
                </Link>
              </div>
            </article>
          ))}
          {filtered.length === 0 && (
            <div className="col-span-full x-empty">
              <div className="x-empty__icon"><Users className="w-6 h-6" /></div>
              <p className="x-empty__title">{t('no_clients')}</p>
              <p className="x-empty__text">{q || city ? t('no_clients_filter', { defaultValue: 'Prueba limpiando la búsqueda o el filtro de ciudad.' }) : ''}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
