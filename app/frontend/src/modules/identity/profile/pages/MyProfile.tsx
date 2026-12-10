import { toast } from '../../../../shared/utils/feedback';
import { useState, useEffect, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, KeyRound, ShieldCheck, Sparkles, Truck, UserRound } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  DOCUMENT_RULES,
  DOCUMENT_TYPES,
  DocumentType,
  handleDigitsOnlyKeyDown,
  handleDocumentKeyDown,
  sanitizeDigits,
  sanitizeDocumentInput,
  validateDocumentNumber,
} from '../../../../shared/utils/documentValidation';
import { api } from '../../../../shared/api/client';
import { useAuth } from '../../../../shared/context/AuthContext';
import { useNotifications } from '../../../../shared/context/NotificationContext';
import { permissionName, roleDescription, roleDisplayName } from '../../../../shared/lib/dbLabels';
import { getCategoriesForBusiness } from '../../../../shared/lib/businessCategories';

type TabKey = 'business' | 'account' | 'vehicle' | 'role' | 'security';

const inputClass =
  'w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:ring-2 focus:ring-brand/30 disabled:opacity-70 dark:border-slate-700 dark:bg-slate-800 dark:text-white';
const labelClass =
  'mb-1.5 block text-xs font-bold uppercase text-slate-700 dark:text-slate-300';
const cardClass =
  'overflow-clip rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900';
const cardHeaderClass =
  'border-b border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/50 sm:p-6';
const cardTitleClass = 'text-lg font-black text-slate-900 dark:text-white';
const cardHintClass = 'mt-1 text-xs text-slate-500 dark:text-slate-400';
const primaryButtonClass =
  'rounded-xl bg-brand px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-brand/20 transition hover:bg-brand-dark active:scale-95 disabled:cursor-not-allowed disabled:opacity-70';

export default function MyProfile() {
  const { t } = useTranslation(['identity', 'common']);
  const { user, tenant, refreshUser, logout } = useAuth();
  const navigate = useNavigate();
  const { push } = useNotifications();

  const isBusiness = user?.role === 'gerente' || user?.role === 'proveedor_admin';
  const isDriver = user?.role === 'domiciliario';
  const profileKind: 'business' | 'driver' | 'platform' = isBusiness
    ? 'business'
    : isDriver
      ? 'driver'
      : 'platform';
  const businessEndpoint = user?.role === 'proveedor_admin' ? '/suppliers/me' : '/restaurants/me';

  const [activeTab, setActiveTab] = useState<TabKey>(isBusiness ? 'business' : 'account');
  const [loading, setLoading] = useState(true);
  const [savingBusiness, setSavingBusiness] = useState(false);
  const [savingAccount, setSavingAccount] = useState(false);
  const [savingVehicle, setSavingVehicle] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const [businessForm, setBusinessForm] = useState({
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

  const [accountForm, setAccountForm] = useState({
    name: '',
    email: '',
    phone: '',
    document_type: 'CC',
    document_number: '',
  });

  const [vehicleForm, setVehicleForm] = useState({
    vehicle_type: 'ninguno',
    vehicle_plate: '',
  });

  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  });

  useEffect(() => {
    let cancelled = false;
    const requests: Promise<unknown>[] = [
      api<{ name?: string | null; email?: string | null; phone?: string | null; document_type?: string | null; document_number?: string | null; vehicle_type?: string | null; vehicle_plate?: string | null }>('/auth/me').then((data) => {
        if (cancelled) return;
        setAccountForm({
          name: data.name || '',
          email: data.email || '',
          phone: data.phone || '',
          document_type: data.document_type || 'CC',
          document_number: data.document_number || '',
        });
        setVehicleForm({
          vehicle_type: data.vehicle_type || 'ninguno',
          vehicle_plate: data.vehicle_plate || '',
        });
      }),
    ];

    if (isBusiness) {
      requests.push(
        api<Record<string, string | null>>(businessEndpoint).then((data) => {
          if (cancelled) return;
          setBusinessForm({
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
      );
    }

    Promise.allSettled(requests).then((results) => {
      if (cancelled) return;
      const failed = results.find((result): result is PromiseRejectedResult => result.status === 'rejected');
      if (failed) {
        toast((failed.reason as Error)?.message || t('profile.loadError'), 'error');
      }
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [businessEndpoint, isBusiness]);

  const handleBusinessSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isBusiness) return;
    setSavingBusiness(true);
    try {
      await api(businessEndpoint, {
        method: 'PUT',
        body: JSON.stringify(businessForm),
      });
      push({ message: t('profile.updated'), at: new Date().toISOString() });
      if (localStorage.getItem('xupply_new_user')) {
        localStorage.removeItem('xupply_new_user');
        navigate(user?.role === 'proveedor_admin' ? '/catalogo' : '/gestion/inventario');
      }
    } catch (err) {
      toast((err as Error).message, 'error');
    } finally {
      setSavingBusiness(false);
    }
  };

  const handleAccountSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!accountForm.name.trim()) {
      toast(t('profile.nameRequired'), 'error');
      return;
    }
    const cleanDoc = accountForm.document_number.trim();
    if (cleanDoc) {
      const docErrKey = validateDocumentNumber((accountForm.document_type || 'CC') as DocumentType, cleanDoc);
      if (docErrKey) {
        toast(t(docErrKey), 'error');
        return;
      }
    }
    setSavingAccount(true);
    try {
      await api('/auth/me', {
        method: 'PUT',
        body: JSON.stringify({
          ...accountForm,
          document_type: cleanDoc ? accountForm.document_type : null,
          document_number: cleanDoc || null,
        }),
      });
      await refreshUser();
      toast(t('profile.accountUpdated'), 'success');
    } catch (err) {
      toast((err as Error).message, 'error');
    } finally {
      setSavingAccount(false);
    }
  };

  const handleVehicleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSavingVehicle(true);
    try {
      await api('/auth/me', {
        method: 'PUT',
        body: JSON.stringify({
          vehicle_type: vehicleForm.vehicle_type === 'ninguno' ? null : vehicleForm.vehicle_type,
          vehicle_plate: vehicleForm.vehicle_plate,
        }),
      });
      await refreshUser();
      toast(t('profile.vehicleUpdated'), 'success');
    } catch (err) {
      toast((err as Error).message, 'error');
    } finally {
      setSavingVehicle(false);
    }
  };

  const handlePasswordSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const { current_password, new_password, confirm_password } = passwordForm;
    if (!current_password || !new_password || !confirm_password) {
      toast(t('profile.security.required'), 'error');
      return;
    }
    if (new_password.length < 10) {
      toast(t('profile.security.tooShort'), 'error');
      return;
    }
    if (new_password !== confirm_password) {
      toast(t('profile.security.mismatch'), 'error');
      return;
    }
    setChangingPassword(true);
    try {
      await api('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ current_password, new_password }),
      });
      sessionStorage.setItem('xupply_flash', t('profile.security.changed'));
      logout();
      // Recarga completa para que el aviso de sesión se muestre en /login.
      window.location.href = '/login';
    } catch (err) {
      toast((err as Error).message || t('profile.security.error'), 'error');
    } finally {
      setChangingPassword(false);
    }
  };

  const HeaderIcon = isBusiness ? Building2 : isDriver ? Truck : ShieldCheck;
  const title = t(`profile.title.${profileKind}`);
  const subtitle =
    profileKind === 'business'
      ? t('profile.subtitle.business', {
          type: t(user?.role === 'proveedor_admin' ? 'profile.type.supplier' : 'profile.type.restaurant'),
        })
      : t(`profile.subtitle.${profileKind}`);

  const tabs: Array<{ key: TabKey; label: string; icon: typeof Building2 }> = isBusiness
    ? [
        { key: 'business', label: t('profile.tabs.business'), icon: Building2 },
        { key: 'account', label: t('profile.tabs.account'), icon: UserRound },
      ]
    : isDriver
      ? [
          { key: 'account', label: t('profile.tabs.personal'), icon: UserRound },
          { key: 'vehicle', label: t('profile.tabs.vehicle'), icon: Truck },
          { key: 'security', label: t('profile.tabs.security'), icon: KeyRound },
        ]
      : [
          { key: 'account', label: t('profile.tabs.account'), icon: UserRound },
          { key: 'role', label: t('profile.tabs.role'), icon: ShieldCheck },
          { key: 'security', label: t('profile.tabs.security'), icon: KeyRound },
        ];

  const isNewUser = !!localStorage.getItem('xupply_new_user');
  const permissions = user?.permissions ?? [];

  const passwordCard = (
    <section className={cardClass}>
      <div className={cardHeaderClass}>
        <h2 className={cardTitleClass}>{t('profile.security.title')}</h2>
        <p className={cardHintClass}>{t('profile.security.hint')}</p>
      </div>
      <form onSubmit={handlePasswordSubmit} className="space-y-4 p-5 sm:p-6">
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className={labelClass} htmlFor="profile-current-password">
              {t('profile.security.current')}
            </label>
            <input
              id="profile-current-password"
              type="password"
              autoComplete="current-password"
              value={passwordForm.current_password}
              onChange={(e) => setPasswordForm({ ...passwordForm, current_password: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="profile-new-password">
              {t('profile.security.new')}
            </label>
            <input
              id="profile-new-password"
              type="password"
              autoComplete="new-password"
              value={passwordForm.new_password}
              onChange={(e) => setPasswordForm({ ...passwordForm, new_password: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="profile-confirm-password">
              {t('profile.security.confirm')}
            </label>
            <input
              id="profile-confirm-password"
              type="password"
              autoComplete="new-password"
              value={passwordForm.confirm_password}
              onChange={(e) => setPasswordForm({ ...passwordForm, confirm_password: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>
        <div className="x-form-actions">
          <button type="submit" disabled={changingPassword} className={primaryButtonClass}>
            {changingPassword ? t('profile.security.saving') : t('profile.security.submit')}
          </button>
        </div>
      </form>
    </section>
  );

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {isNewUser && isBusiness && (
        <div className="flex items-start gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800 shadow-sm animate-in fade-in slide-in-from-top-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-black">{t('profile.welcomeTitle')}</h2>
            <p className="mt-1 text-sm font-medium opacity-90">{t('profile.welcomeText')}</p>
          </div>
        </div>
      )}

      <header className="overflow-hidden rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand text-white shadow-lg shadow-brand/20">
            <HeaderIcon className="h-7 w-7" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-black text-slate-900 dark:text-white">{title}</h1>
              <span className="rounded-full bg-brand/10 px-2.5 py-1 text-[11px] font-bold text-brand">
                {roleDisplayName(user?.role)}
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
            <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
              @{user?.username} · {tenant?.name || 'Xupply'}
            </p>
          </div>
        </div>
      </header>

      <div
        role="tablist"
        className="no-scrollbar flex gap-1 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const selected = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-xs font-bold transition sm:text-sm ${
                selected
                  ? 'bg-brand text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-12 text-center text-sm font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          {t('profile.loading')}
        </div>
      ) : (
        <>
          {activeTab === 'business' && isBusiness && (
            <section className={cardClass}>
              <div className={cardHeaderClass}>
                <h2 className={cardTitleClass}>{t('profile.businessSection')}</h2>
                <p className={cardHintClass}>{t('profile.businessHint')}</p>
              </div>
              <form onSubmit={handleBusinessSubmit} className="space-y-6 p-5 sm:p-6">
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div>
                    <label className={labelClass}>{t('profile.businessName')}</label>
                    <input
                      value={businessForm.name}
                      onChange={(e) => setBusinessForm({ ...businessForm, name: e.target.value })}
                      required
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>{t('profile.nit')}</label>
                    <input
                      value={businessForm.nit}
                      onChange={(e) => setBusinessForm({ ...businessForm, nit: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>{t('profile.phone')}</label>
                    <input
                      value={businessForm.phone}
                      onChange={(e) => setBusinessForm({ ...businessForm, phone: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>{t('profile.email')}</label>
                    <input
                      type="email"
                      value={businessForm.email}
                      onChange={(e) => setBusinessForm({ ...businessForm, email: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className={labelClass}>{t('profile.address')}</label>
                    <input
                      value={businessForm.address}
                      onChange={(e) => setBusinessForm({ ...businessForm, address: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>{t('profile.city')}</label>
                    <input
                      value={businessForm.city}
                      onChange={(e) => setBusinessForm({ ...businessForm, city: e.target.value })}
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>{t('profile.category')}</label>
                    <select
                      value={businessForm.category}
                      onChange={(e) => setBusinessForm({ ...businessForm, category: e.target.value })}
                      className={inputClass}
                    >
                      {getCategoriesForBusiness(user?.role === 'proveedor_admin' ? 'supplier' : 'restaurant', businessForm.category).map((cat) => (
                        <option key={cat.value} value={cat.value}>
                          {cat.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className={labelClass}>{t('profile.description')}</label>
                    <textarea
                      value={businessForm.description}
                      onChange={(e) => setBusinessForm({ ...businessForm, description: e.target.value })}
                      rows={3}
                      className={`${inputClass} resize-none`}
                      placeholder={t('profile.descriptionPlaceholder')}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>{t('profile.logoUrl')}</label>
                    <input
                      value={businessForm.logo_url}
                      onChange={(e) => setBusinessForm({ ...businessForm, logo_url: e.target.value })}
                      placeholder="https://..."
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>{t('profile.coverUrl')}</label>
                    <input
                      value={businessForm.cover_url}
                      onChange={(e) => setBusinessForm({ ...businessForm, cover_url: e.target.value })}
                      placeholder="https://..."
                      className={inputClass}
                    />
                  </div>
                </div>
                <div className="x-form-actions">
                  <button type="submit" disabled={savingBusiness} className={primaryButtonClass}>
                    {savingBusiness
                      ? t('profile.saving')
                      : isNewUser
                        ? t(user?.role === 'proveedor_admin' ? 'profile.saveAndContinueCatalog' : 'profile.saveAndContinue')
                        : t('common.action.saveChanges')}
                  </button>
                </div>
              </form>
            </section>
          )}

          {activeTab === 'account' && (
            <div className="space-y-6">
              <section className={cardClass}>
                <div className={cardHeaderClass}>
                  <h2 className={cardTitleClass}>{t('profile.accountSection')}</h2>
                  <p className={cardHintClass}>{t('profile.accountHint')}</p>
                </div>
                <form onSubmit={handleAccountSubmit} className="space-y-5 p-5 sm:p-6">
                  <div className="grid gap-5 md:grid-cols-2">
                    <div>
                      <label className={labelClass} htmlFor="profile-name">
                        {t('profile.fullName')}
                      </label>
                      <input
                        id="profile-name"
                        value={accountForm.name}
                        onChange={(e) => setAccountForm({ ...accountForm, name: e.target.value })}
                        required
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass} htmlFor="profile-username">
                        {t('profile.username')}
                      </label>
                      <input
                        id="profile-username"
                        value={user?.username ?? ''}
                        disabled
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass} htmlFor="profile-email">
                        {t('profile.emailLabel')}
                      </label>
                      <input
                        id="profile-email"
                        type="email"
                        value={accountForm.email}
                        onChange={(e) => setAccountForm({ ...accountForm, email: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass} htmlFor="profile-phone">
                        {t('profile.phoneLabel')}
                      </label>
                      <input
                        id="profile-phone"
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        value={accountForm.phone}
                        onKeyDown={handleDigitsOnlyKeyDown}
                        onChange={(e) => setAccountForm({ ...accountForm, phone: sanitizeDigits(e.target.value, 10) })}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass} htmlFor="profile-doc-type">
                        {t('register.form.documentType')}
                      </label>
                      <select
                        id="profile-doc-type"
                        value={accountForm.document_type}
                        onChange={(e) => {
                          const nextType = e.target.value as DocumentType;
                          setAccountForm((prev) => ({
                            ...prev,
                            document_type: nextType,
                            document_number: sanitizeDocumentInput(nextType, prev.document_number),
                          }));
                        }}
                        className={inputClass}
                      >
                        {DOCUMENT_TYPES.map((dt) => (
                          <option key={dt} value={dt}>{dt}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={labelClass} htmlFor="profile-doc-number">
                        {t('register.form.repDocument')}
                      </label>
                      <input
                        id="profile-doc-number"
                        value={accountForm.document_number}
                        onKeyDown={(e) => handleDocumentKeyDown((accountForm.document_type || 'CC') as DocumentType, e)}
                        onChange={(e) =>
                          setAccountForm({
                            ...accountForm,
                            document_number: sanitizeDocumentInput((accountForm.document_type || 'CC') as DocumentType, e.target.value),
                          })
                        }
                        inputMode={DOCUMENT_RULES[(accountForm.document_type || 'CC') as DocumentType].inputMode}
                        maxLength={DOCUMENT_RULES[(accountForm.document_type || 'CC') as DocumentType].maxLength}
                        className={inputClass}
                      />
                    </div>
                  </div>
                  <div className="x-form-actions">
                    <button type="submit" disabled={savingAccount} className={primaryButtonClass}>
                      {savingAccount ? t('profile.saving') : t('profile.saveAccount')}
                    </button>
                  </div>
                </form>
              </section>
              {isBusiness && passwordCard}
            </div>
          )}

          {activeTab === 'vehicle' && isDriver && (
            <section className={cardClass}>
              <div className={cardHeaderClass}>
                <h2 className={cardTitleClass}>{t('profile.vehicleSection')}</h2>
                <p className={cardHintClass}>{t('profile.vehicleHint')}</p>
              </div>
              <form onSubmit={handleVehicleSubmit} className="space-y-5 p-5 sm:p-6">
                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <label className={labelClass} htmlFor="profile-vehicle-type">
                      {t('profile.vehicleType')}
                    </label>
                    <select
                      id="profile-vehicle-type"
                      value={vehicleForm.vehicle_type}
                      onChange={(e) => {
                        const vehicle_type = e.target.value;
                        setVehicleForm({
                          vehicle_type,
                          vehicle_plate: vehicle_type === 'ninguno' ? '' : vehicleForm.vehicle_plate,
                        });
                      }}
                      className={inputClass}
                    >
                      <option value="ninguno">{t('profile.vehicleNone')}</option>
                      <option value="moto">{t('profile.vehicleMoto')}</option>
                      <option value="camion">{t('profile.vehicleCamion')}</option>
                      <option value="furgon">{t('profile.vehicleFurgon')}</option>
                      <option value="camioneta">{t('profile.vehicleCamioneta')}</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelClass} htmlFor="profile-vehicle-plate">
                      {t('profile.vehiclePlate')}
                    </label>
                    <input
                      id="profile-vehicle-plate"
                      value={vehicleForm.vehicle_plate}
                      onChange={(e) => setVehicleForm({ ...vehicleForm, vehicle_plate: e.target.value })}
                      disabled={vehicleForm.vehicle_type === 'ninguno'}
                      placeholder={t('profile.vehiclePlatePlaceholder')}
                      className={inputClass}
                    />
                  </div>
                </div>
                <div className="x-form-actions">
                  <button type="submit" disabled={savingVehicle} className={primaryButtonClass}>
                    {savingVehicle ? t('profile.saving') : t('profile.saveVehicle')}
                  </button>
                </div>
              </form>
            </section>
          )}

          {activeTab === 'role' && !isBusiness && !isDriver && (
            <section className={cardClass}>
              <div className={cardHeaderClass}>
                <h2 className={cardTitleClass}>{t('profile.roleSection.title')}</h2>
                <p className={cardHintClass}>{t('profile.roleSection.hint')}</p>
              </div>
              <div className="space-y-5 p-5 sm:p-6">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/60">
                  <p className={labelClass}>{t('profile.roleSection.assignedRole')}</p>
                  <div className="mt-2 flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
                      <ShieldCheck className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="text-sm font-black text-slate-900 dark:text-white">
                        {roleDisplayName(user?.role)}
                      </p>
                      {roleDescription(user?.role) ? (
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {roleDescription(user?.role)}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div>
                  <p className={labelClass}>{t('profile.roleSection.permissions')}</p>
                  {permissions.length ? (
                    <div className="flex flex-wrap gap-2">
                      {permissions.map((permission) => (
                        <span
                          key={permission}
                          className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        >
                          {permissionName(permission)}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      {t('profile.roleSection.empty')}
                    </p>
                  )}
                </div>
              </div>
            </section>
          )}

          {activeTab === 'security' && !isBusiness && passwordCard}
        </>
      )}
    </div>
  );
}
