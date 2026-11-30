import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { isCapacitorNative } from '../api/client';
import { IconAndroid, IconDownload, IconClose, IconCheck } from './Icons';

interface AppDownloadNoticeProps {
  className?: string;
  compact?: boolean;
  dismissible?: boolean;
}

export default function AppDownloadNotice({
  className = '',
  compact = false,
  dismissible = true,
}: AppDownloadNoticeProps) {
  const { t } = useTranslation('ui');
  const [dismissed, setDismissed] = useState(() => {
    if (!dismissible || typeof window === 'undefined') return false;
    return sessionStorage.getItem('xupply_hide_app_notice') === 'true';
  });
  const [copied, setCopied] = useState(false);

  // Si el usuario ya está usando la app nativa en Android, o si fue descartado (cuando es descartable)
  if (isCapacitorNative() || (dismissible && dismissed)) {
    return null;
  }

  const handleDismiss = () => {
    if (dismissible) {
      setDismissed(true);
      sessionStorage.setItem('xupply_hide_app_notice', 'true');
    }
  };

  const handleCopyLink = async () => {
    const fullUrl = `${window.location.origin}/Xupply.apk?v=` + Date.now();
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
    }
  };

  if (compact) {
    return (
      <div
        className={`rounded-2xl border-2 border-emerald-500/70 bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950 p-3.5 text-white shadow-lg flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 ${className}`}
        role="region"
        aria-label={t('appDownload.ariaLabel')}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-9 w-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-400/50">
            <IconAndroid className="w-5 h-5 text-emerald-400" />
          </div>
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-black text-white leading-tight">
              {t('appDownload.ask')}
            </p>
            <p className="text-[11px] text-emerald-300 font-medium">
              {t('appDownload.compactSubtitle')}
            </p>
          </div>
        </div>

        <Link
          to="/descargar"
          className="shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-slate-950 font-black text-xs transition shadow-md cursor-pointer"
        >
          <IconDownload className="w-4 h-4 text-slate-950" />
          <span>{t('appDownload.downloadApk')}</span>
        </Link>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden rounded-3xl border-2 border-emerald-500/50 bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 p-4 sm:p-5 text-white shadow-lg transition duration-200 dark:border-emerald-500/40 ${className}`}
      role="region"
      aria-label={t('appDownload.ariaLabel')}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Contenido principal */}
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="h-12 w-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/30 shadow-inner">
            <IconAndroid className="w-6 h-6 text-emerald-400" />
          </div>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base sm:text-lg font-black tracking-tight text-white">
                {t('appDownload.ask')}
              </h3>
              <span className="rounded-full bg-emerald-500/20 border border-emerald-400/40 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-emerald-300">
                {t('appDownload.badge')}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-300 leading-relaxed max-w-xl">
              {t('appDownload.description')}
            </p>
          </div>
        </div>

        {/* Botones de acción */}
        <div className="flex items-center gap-2 shrink-0 flex-wrap sm:flex-nowrap">
          <Link
            to="/descargar"
            className="inline-flex items-center gap-2 rounded-2xl bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-slate-950 font-black px-4 py-2.5 text-xs shadow-md transition cursor-pointer"
            title={t('appDownload.downloadTitle')}
          >
            <IconDownload className="w-4 h-4 text-slate-950" />
            <span>{t('appDownload.downloadApk')}</span>
          </Link>

          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 rounded-2xl bg-white/10 hover:bg-white/20 active:scale-95 text-slate-200 font-bold px-3 py-2.5 text-xs transition cursor-pointer border border-white/15"
            title={t('appDownload.copyTitle')}
          >
            {copied ? (
              <>
                <IconCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-300">{t('appDownload.copied')}</span>
              </>
            ) : (
              <span>{t('appDownload.copyLink')}</span>
            )}
          </button>

          {dismissible && (
            <button
              type="button"
              onClick={handleDismiss}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
              title={t('appDownload.dismissTitle')}
              aria-label={t('appDownload.dismissAriaLabel')}
            >
              <IconClose className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
