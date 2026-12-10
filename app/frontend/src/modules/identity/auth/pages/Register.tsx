import { useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth, RegisterData, RegisterResult } from '../../../../shared/context/AuthContext';
import { IconFood, IconTruck } from '../../../../shared/ui/Icons';
import { Check } from 'lucide-react';
import {
  MAX_DOC_BYTES,
  VERIFICATION_DOCS,
  VerificationDocType,
  uploadVerificationDocument,
} from '../../../../shared/utils/verification';
import { SUPPLIER_CATEGORIES } from '../../../../shared/lib/businessCategories';
import {
  DOCUMENT_RULES,
  DOCUMENT_TYPES,
  DocumentType,
  handleDigitsOnlyKeyDown,
  handleDocumentKeyDown,
  handleNitKeyDown,
  handleNoSpacesKeyDown,
  handleUsernameKeyDown,
  sanitizeDigits,
  sanitizeDocumentInput,
  sanitizeNit,
  sanitizeUsername,
  validateDocumentNumber,
} from '../../../../shared/utils/documentValidation';

const RESTAURANT_CATEGORIES = [
  { value: 'postres', key: 'register.categories.postres' },
  { value: 'brunch', key: 'register.categories.brunch' },
  { value: 'bbq', key: 'register.categories.bbq' },
  { value: 'asiatico', key: 'register.categories.asiatico' },
  { value: 'latino', key: 'register.categories.latino' },
  { value: 'hamburguesas', key: 'register.categories.hamburguesas' },
  { value: 'pizzeria', key: 'register.categories.pizzeria' },
  { value: 'saludable', key: 'register.categories.saludable' },
];

type FormState = RegisterData & {
  document_type: DocumentType;
  document_number: string;
};

const empty: FormState = {
  username: '',
  password: '',
  name: '',
  email: '',
  phone: '',
  type: 'restaurante',
  category: 'latino',
  nit: '',
  address: '',
  city: 'Bucaramanga',
  department: 'Santander',
  legal_rep_name: '',
  legal_rep_document: '',
  document_type: 'CC',
  document_number: '',
};

const STEPS = ['register.steps.company', 'register.steps.representative', 'register.steps.documents'];

const inputClass =
  'w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 transition focus:outline-none focus:ring-2 focus:ring-brand/30 dark:border-slate-700 dark:bg-slate-800/50 dark:text-white';
const labelClass = 'mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300';

export default function Register() {
  const { t } = useTranslation('identity');
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState<FormState>(empty);
  const [docs, setDocs] = useState<Partial<Record<VerificationDocType, File>>>({});
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [uploadWarning, setUploadWarning] = useState('');
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState('');
  const [result, setResult] = useState<RegisterResult | null>(null);
  const [copied, setCopied] = useState(false);
  const firstFieldRef = useRef<HTMLInputElement | null>(null);

  const docRule = DOCUMENT_RULES[form.document_type];

  const updateField = (key: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const nextErrors = { ...prev };
        delete nextErrors[key];
        return nextErrors;
      });
    }
  };

  const set = (key: keyof FormState) => (e: { target: { value: string } }) =>
    updateField(key, e.target.value);

  const docLabel = (doc: VerificationDocType) => t(`register.documents.${doc}`);

  const statusLink = useMemo(
    () => (result ? `${window.location.origin}/verificacion/${result.verification_token}` : ''),
    [result]
  );

  const validateStep = (current: number): string => {
    const errs: Record<string, string> = {};
    if (current === 0) {
      if (!form.name.trim()) errs.name = t('register.validation.businessName');
      if (!/^\d{9,15}$/.test(form.nit.replace(/[.\s-]/g, ''))) {
        errs.nit = t('register.validation.nit');
      }
      if (!form.address.trim()) errs.address = t('register.validation.address');
      if (!form.city.trim()) errs.city = t('register.validation.city');
      if (!/^\d{7,10}$/.test(form.phone.replace(/\D/g, ''))) {
        errs.phone = t('register.validation.phone');
      }
    }
    if (current === 1) {
      if (!form.legal_rep_name.trim()) errs.legal_rep_name = t('register.validation.legalRepName');
      const docErrKey = validateDocumentNumber(form.document_type, form.document_number);
      if (docErrKey) {
        errs.document_number = t(docErrKey);
      }
      if (!/^[a-z0-9._-]{3,40}$/.test(form.username.trim().toLowerCase())) {
        errs.username = t('register.validation.username');
      }
      if (form.password.length < 8) errs.password = t('register.validation.password');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
        errs.email = t('register.validation.email');
      }
    }
    setFieldErrors(errs);
    const firstMsg = Object.values(errs)[0];
    if (firstMsg) return firstMsg;

    if (current === 2) {
      const missing = VERIFICATION_DOCS.filter((doc) => !docs[doc]);
      if (missing.length) {
        return t('register.validation.missingDocuments', {
          docs: missing.map(docLabel).join(', '),
        });
      }
    }
    return '';
  };

  const next = () => {
    const message = validateStep(step);
    if (message) {
      setError(message);
      return;
    }
    setError('');
    setStep((prev) => Math.min(prev + 1, STEPS.length - 1));
  };

  const back = () => {
    setError('');
    setStep((prev) => Math.max(prev - 1, 0));
  };

  const pickDoc = (doc: VerificationDocType) => (e: { target: { files?: FileList | null } }) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_DOC_BYTES) {
      setError(t('register.validation.fileTooBig', { doc: docLabel(doc) }));
      return;
    }
    setError('');
    setDocs((prev) => ({ ...prev, [doc]: file }));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    for (let index = 0; index < STEPS.length; index++) {
      const message = validateStep(index);
      if (message) {
        setStep(index);
        setError(message);
        return;
      }
    }

    setError('');
    setUploadWarning('');
    setLoading(true);
    let created: RegisterResult | null = null;
    try {
      const cleanDoc = sanitizeDocumentInput(form.document_type, form.document_number).trim();
      created = await register({
        ...form,
        name: form.name.trim(),
        username: form.username.trim().toLowerCase(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        nit: form.nit.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        legal_rep_name: form.legal_rep_name.trim(),
        legal_rep_document: cleanDoc,
        document_type: form.document_type,
        document_number: cleanDoc,
        category: form.type === 'restaurante' ? form.category || 'latino' : form.category || 'Abarrotes y General',
      });

      // Los documentos se envían uno por uno para no superar el límite del API.
      const failures: string[] = [];
      for (let index = 0; index < VERIFICATION_DOCS.length; index++) {
        const doc = VERIFICATION_DOCS[index];
        const file = docs[doc];
        if (!file) continue;
        setProgress(
          t('register.progress', {
            doc: docLabel(doc),
            current: index + 1,
            total: VERIFICATION_DOCS.length,
          })
        );
        try {
          await uploadVerificationDocument(created.verification_token, doc, file);
        } catch (uploadErr) {
          failures.push(`${docLabel(doc)}: ${(uploadErr as Error).message}`);
        }
      }
      if (failures.length) {
        setUploadWarning(
          t('register.validation.uploadWarning', { docs: failures.join(' · ') })
        );
      }
      setResult(created);
    } catch (err) {
      setError((err as Error).message || t('register.validation.registerFailed'));
      if (created) setResult(created);
    } finally {
      setLoading(false);
      setProgress('');
    }
  };

  const copyLink = async () => {
    if (!statusLink || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(statusLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* sin permiso de portapapeles */
    }
  };

  if (result) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-clip bg-slate-50 px-4 py-10 dark:bg-[#0b1120]">
        <div className="absolute -top-40 -left-40 h-[600px] w-[600px] rounded-full bg-amber-300/30 blur-[120px] dark:bg-amber-500/10" />
        <div className="absolute -bottom-40 -right-40 h-[600px] w-[600px] rounded-full bg-emerald-300/30 blur-[120px] dark:bg-emerald-500/10" />
        <div className="relative z-10 w-full max-w-lg rounded-3xl border border-white/50 bg-white/85 p-8 text-center shadow-2xl backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/85">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
            <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l2 2m6-2a8 8 0 11-16 0 8 8 0 0116 0z" />
            </svg>
          </div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">{t('register.result.title')}</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            {t('register.result.receivedIntro')} <strong>{result.name}</strong>{t('register.result.receivedRest')}
          </p>

          <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-left text-xs text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
            <p className="font-bold">{t('register.result.reviewNotice')}</p>
            <p className="mt-1">{t('register.result.emailNotice')}</p>
          </div>

          {uploadWarning && (
            <div className="mt-3 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-left text-xs text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              {uploadWarning}
            </div>
          )}

          <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-3 text-left dark:border-slate-700 dark:bg-slate-800/60">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t('register.result.trackingLink')}
            </p>
            <p className="mt-1 break-all font-mono text-[11px] text-slate-700 dark:text-slate-200">{statusLink}</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={copyLink}
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200"
              >
                {copied ? t('register.result.copied') : t('register.result.copyLink')}
              </button>
              <button
                type="button"
                onClick={() => navigate(`/verificacion/${result.verification_token}`)}
                className="rounded-xl bg-brand px-3 py-2 text-xs font-bold text-white transition hover:bg-brand-dark"
              >
                {t('register.result.viewStatus')}
              </button>
            </div>
          </div>

          <p className="mt-5 text-[11px] text-slate-500 dark:text-slate-400">
            {t('register.result.savedLink', { email: form.email })}
          </p>
          <Link to="/login" className="mt-4 inline-block text-xs font-bold text-brand hover:underline">
            {t('register.result.backToLogin')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-clip bg-slate-50 px-4 py-8 dark:bg-[#0b1120]">
      <div className="pointer-events-none absolute -top-40 -left-40 h-[600px] w-[600px] rounded-full bg-sky-400/30 blur-[120px] dark:bg-sky-500/10" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-[600px] w-[600px] rounded-full bg-emerald-400/30 blur-[120px] dark:bg-emerald-500/10" />

      <div className="relative z-10 w-full max-w-2xl rounded-3xl border border-white/50 bg-white/85 p-6 shadow-2xl backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/85 sm:p-8">
        <div className="mb-5 text-center">
          <div className="mb-2 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand/10 text-2xl font-black text-brand">
            Z
          </div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">{t('register.title')}</h1>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {t('register.subtitle')}
          </p>
        </div>

        {/* Progreso */}
        <ol className="mb-5 grid grid-cols-3 gap-2">
          {STEPS.map((label, index) => (
            <li key={label} className="flex items-center gap-2">
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-black ${
                  index < step
                    ? 'bg-emerald-500 text-white'
                    : index === step
                    ? 'bg-brand text-white'
                    : 'bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                {index < step ? <Check className="h-3.5 w-3.5" /> : index + 1}
              </span>
              <span
                className={`truncate text-[11px] font-bold ${
                  index === step ? 'text-slate-900 dark:text-white' : 'text-slate-400'
                }`}
              >
                {t(label)}
              </span>
            </li>
          ))}
        </ol>

        {error && (
          <div className="mb-4 flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
            <svg className="mt-0.5 h-4 w-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={submit} className="space-y-4">
          {step === 0 && (
            <>
              <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1.5 dark:bg-slate-800/50">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, type: 'restaurante', category: 'latino' })}
                  className={`flex items-center justify-center gap-2 rounded-xl py-2 text-xs font-bold transition ${
                    form.type === 'restaurante'
                      ? 'bg-white text-brand shadow-sm dark:bg-slate-700'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  <IconFood className="h-4 w-4" />
                  <span>{t('register.type.restaurant')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setForm({ ...form, type: 'proveedor', category: 'Abarrotes y General' })}
                  className={`flex items-center justify-center gap-2 rounded-xl py-2 text-xs font-bold transition ${
                    form.type === 'proveedor'
                      ? 'bg-white text-emerald-600 shadow-sm dark:bg-slate-700'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  <IconTruck className="h-4 w-4" />
                  <span>{t('register.type.supplier')}</span>
                </button>
              </div>

              <div>
                <label className={labelClass}>
                  {form.type === 'restaurante' ? t('register.form.nameRestaurant') : t('register.form.nameSupplier')}
                </label>
                <input
                  ref={firstFieldRef}
                  value={form.name}
                  onChange={set('name')}
                  placeholder={form.type === 'restaurante' ? t('register.form.namePlaceholderRestaurant') : t('register.form.namePlaceholderSupplier')}
                  className={inputClass}
                  required
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>{t('register.form.nit')}</label>
                  <input
                    value={form.nit}
                    onKeyDown={handleNitKeyDown}
                    onChange={(e) => updateField('nit', sanitizeNit(e.target.value))}
                    placeholder="900123456-7"
                    inputMode="numeric"
                    maxLength={15}
                    className={inputClass}
                    required
                  />
                  {fieldErrors.nit ? (
                    <p className="mt-1 text-[11px] font-medium text-rose-600 dark:text-rose-400">{fieldErrors.nit}</p>
                  ) : (
                    <p className="mt-1 text-[10px] text-slate-400">{t('register.form.nitHint')}</p>
                  )}
                </div>
                <div>
                  <label className={labelClass}>{t('register.form.companyPhone')}</label>
                  <input
                    value={form.phone}
                    onKeyDown={handleDigitsOnlyKeyDown}
                    onChange={(e) => updateField('phone', sanitizeDigits(e.target.value, 10))}
                    placeholder="3151234567"
                    inputMode="numeric"
                    maxLength={10}
                    className={inputClass}
                    required
                  />
                  {fieldErrors.phone && (
                    <p className="mt-1 text-[11px] font-medium text-rose-600 dark:text-rose-400">{fieldErrors.phone}</p>
                  )}
                </div>
              </div>

              <div>
                <label className={labelClass}>{t('register.form.address')}</label>
                <input
                  value={form.address}
                  onChange={set('address')}
                  placeholder={t('register.form.addressPlaceholder')}
                  className={inputClass}
                  required
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>{t('register.form.city')}</label>
                  <input value={form.city} onChange={set('city')} className={inputClass} required />
                </div>
                <div>
                  <label className={labelClass}>{t('register.form.department')}</label>
                  <input value={form.department} onChange={set('department')} className={inputClass} />
                </div>
              </div>

              {form.type === 'restaurante' ? (
                <div className="space-y-2 rounded-2xl border border-brand/20 bg-brand/5 p-4 dark:border-brand/30 dark:bg-brand/10">
                  <label className="flex items-center gap-1.5 text-xs font-bold text-brand-dark dark:text-brand-light">
                    {t('register.form.gastronomy')}
                  </label>
                  <p className="text-[11px] leading-tight text-slate-500 dark:text-slate-400">
                    {t('register.form.gastronomyHint')}
                  </p>
                  <select
                    value={form.category}
                    onChange={set('category')}
                    className="w-full rounded-xl border border-brand/30 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand/40 dark:border-slate-700 dark:bg-slate-800/50 dark:text-white"
                  >
                    {RESTAURANT_CATEGORIES.map((category) => (
                      <option key={category.value} value={category.value}>
                        {t(category.key)}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="space-y-2 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4 dark:border-emerald-500/30 dark:bg-emerald-500/10">
                  <label className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                    {t('register.form.gastronomy')}
                  </label>
                  <select
                    value={form.category || 'Abarrotes y General'}
                    onChange={set('category')}
                    className="w-full rounded-xl border border-emerald-500/30 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 dark:border-slate-700 dark:bg-slate-800/50 dark:text-white"
                  >
                    {SUPPLIER_CATEGORIES.map((category) => (
                      <option key={category.value} value={category.value}>
                        {category.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </>
          )}

          {step === 1 && (
            <>
              <div>
                <label className={labelClass}>{t('register.form.repName')}</label>
                <input
                  value={form.legal_rep_name}
                  onChange={set('legal_rep_name')}
                  placeholder={t('register.form.repNamePlaceholder')}
                  className={inputClass}
                  required
                />
                {fieldErrors.legal_rep_name && (
                  <p className="mt-1 text-[11px] font-medium text-rose-600 dark:text-rose-400">{fieldErrors.legal_rep_name}</p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>{t('register.form.documentType')}</label>
                  <select
                    value={form.document_type}
                    onChange={(e) => {
                      const nextType = e.target.value as DocumentType;
                      setForm((prev) => ({
                        ...prev,
                        document_type: nextType,
                        document_number: sanitizeDocumentInput(nextType, prev.document_number),
                      }));
                      if (fieldErrors.document_number) {
                        setFieldErrors((prev) => {
                          const nextErrors = { ...prev };
                          delete nextErrors.document_number;
                          return nextErrors;
                        });
                      }
                    }}
                    className={inputClass}
                  >
                    {DOCUMENT_TYPES.map((dt) => (
                      <option key={dt} value={dt}>
                        {t(`register.form.docTypes.${dt}`)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>{t('register.form.repDocument')}</label>
                  <input
                    value={form.document_number}
                    onKeyDown={(e) => handleDocumentKeyDown(form.document_type, e)}
                    onChange={(e) =>
                      updateField('document_number', sanitizeDocumentInput(form.document_type, e.target.value))
                    }
                    placeholder={form.document_type === 'CC' ? '1098765432' : 'AB123456'}
                    inputMode={docRule.inputMode}
                    maxLength={docRule.maxLength}
                    className={inputClass}
                    required
                  />
                  {fieldErrors.document_number ? (
                    <p className="mt-1 text-[11px] font-medium text-rose-600 dark:text-rose-400">
                      {fieldErrors.document_number}
                    </p>
                  ) : (
                    <p className="mt-1 text-[10px] text-slate-400">{t(docRule.hintKey)}</p>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-[11px] text-slate-600 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
                {t('register.form.repDocumentHint')}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>{t('register.form.username')}</label>
                  <input
                    value={form.username}
                    onKeyDown={handleUsernameKeyDown}
                    onChange={(e) => updateField('username', sanitizeUsername(e.target.value))}
                    placeholder={t('register.form.usernamePlaceholder')}
                    autoComplete="username"
                    maxLength={40}
                    className={inputClass}
                    required
                  />
                  {fieldErrors.username && (
                    <p className="mt-1 text-[11px] font-medium text-rose-600 dark:text-rose-400">{fieldErrors.username}</p>
                  )}
                </div>
                <div>
                  <label className={labelClass}>{t('register.form.password')}</label>
                  <input
                    type="password"
                    value={form.password}
                    onChange={set('password')}
                    placeholder={t('register.form.passwordPlaceholder')}
                    autoComplete="new-password"
                    className={inputClass}
                    required
                    minLength={8}
                  />
                  {fieldErrors.password && (
                    <p className="mt-1 text-[11px] font-medium text-rose-600 dark:text-rose-400">{fieldErrors.password}</p>
                  )}
                </div>
              </div>

              <div>
                <label className={labelClass}>{t('register.form.email')}</label>
                <input
                  type="email"
                  value={form.email}
                  onKeyDown={handleNoSpacesKeyDown}
                  onChange={(e) => updateField('email', e.target.value.trimStart())}
                  placeholder={t('register.form.emailPlaceholder')}
                  autoComplete="email"
                  className={inputClass}
                  required
                />
                {fieldErrors.email ? (
                  <p className="mt-1 text-[11px] font-medium text-rose-600 dark:text-rose-400">{fieldErrors.email}</p>
                ) : (
                  <p className="mt-1 text-[10px] text-slate-400">{t('register.form.emailHint')}</p>
                )}
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-[11px] text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
                <p className="font-bold">{t('register.form.docsTitle')}</p>
                <p className="mt-0.5">
                  {t('register.form.docsHint')}
                </p>
              </div>

              <div className="space-y-3">
                {VERIFICATION_DOCS.map((doc) => {
                  const file = docs[doc];
                  return (
                    <div
                      key={doc}
                      className={`rounded-2xl border p-3 ${
                        file
                          ? 'border-emerald-300 bg-emerald-50/60 dark:border-emerald-500/40 dark:bg-emerald-500/10'
                          : 'border-dashed border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-800/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
                            {docLabel(doc)} *
                          </p>
                          <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                            {file ? `${file.name} · ${(file.size / 1024).toFixed(0)} KB` : t('register.form.noFile')}
                          </p>
                        </div>
                        <label className="shrink-0 cursor-pointer rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-[11px] font-bold text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-200">
                          {file ? t('register.form.change') : t('register.form.attach')}
                          <input
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                            className="hidden"
                            onChange={pickDoc(doc)}
                          />
                        </label>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-[11px] text-slate-600 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
                {t('register.form.privacy')}
              </div>
            </>
          )}

          <div className="x-form-actions">
            {step > 0 && (
              <button
                type="button"
                onClick={back}
                disabled={loading}
                className="rounded-2xl border border-slate-300 px-4 py-3 text-xs font-bold text-slate-600 transition hover:bg-slate-100 disabled:opacity-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {t('register.form.back')}
              </button>
            )}
            {step < STEPS.length - 1 ? (
              <button
                type="button"
                onClick={next}
                className="flex-1 rounded-2xl bg-brand py-3 text-sm font-bold text-white shadow-md shadow-brand/20 transition hover:bg-brand-dark active:scale-[0.99]"
              >
                {t('register.form.continue')}
              </button>
            ) : (
              <button
                type="submit"
                disabled={loading}
                className="flex-1 rounded-2xl bg-brand py-3 text-sm font-bold text-white shadow-md shadow-brand/20 transition hover:bg-brand-dark active:scale-[0.99] disabled:opacity-60"
              >
                {loading ? progress || t('register.form.submitting') : t('register.form.submit')}
              </button>
            )}
          </div>
        </form>

        <p className="mt-5 text-center text-xs text-slate-500">
          {t('register.form.haveAccount')}{' '}
          <Link to="/login" className="font-bold text-brand hover:underline">
            {t('register.form.signInHere')}
          </Link>
        </p>
      </div>
    </div>
  );
}
