import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../../shared/context/AuthContext';
import {
  shellRoleLabel,
  type ShellContent,
  type ShellPreviewRole,
} from '../../../shared/lib/shellContent';

interface Props {
  role: ShellPreviewRole;
  content: ShellContent;
  height?: number;
}

const ROLE_HOME: Record<ShellPreviewRole, string> = {
  admin: '/',
  gerente: '/',
  proveedor_admin: '/',
  domiciliario: '/repartidor',
  verificador: '/',
};

export default function AppLivePreview({ role, content, height = 720 }: Props) {
  const { t } = useTranslation('admin');
  const { user } = useAuth();
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [ready, setReady] = useState(false);
  const [nonce, setNonce] = useState(0);

  const src = useMemo(() => {
    const path = ROLE_HOME[role] || '/';
    return `/__preview${path}?previewRole=${encodeURIComponent(role)}&n=${nonce}`;
  }, [role, nonce]);

  useEffect(() => {
    setReady(false);
  }, [src]);

  useEffect(() => {
    const handler = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.source !== iframeRef.current?.contentWindow) return;
      const data = event.data as { type?: string } | null;
      if (data?.type === 'xupply:preview-ready') setReady(true);
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, []);

  useEffect(() => {
    const frame = iframeRef.current;
    if (!frame?.contentWindow || !ready) return;
    frame.contentWindow.postMessage(
      {
        type: 'xupply:preview-shell',
        role,
        content,
      },
      window.location.origin,
    );
  }, [content, role, ready]);

  const canPreview = user?.role === 'tecnico' || user?.role === 'admin';

  return (
    <div className="sp-live">
      <div className="sp-live__bar">
        <div className="sp-live__meta">
          <span className="sp-live__dot" />
          <span className="sp-live__label">{t('content.preview.live_view')}</span>
        </div>
        <div className="sp-live__actions">
          <button type="button" className="ce__btn ce__btn--ghost" onClick={() => setNonce((n) => n + 1)}>
            {t('content.preview.reload')}
          </button>
        </div>
      </div>
      {!canPreview ? (
        <div className="ce__alert ce__alert--warn">{t('content.preview.restricted')}</div>
      ) : (
        <iframe
          ref={iframeRef}
          key={src}
          title={t('content.preview.iframe_title', { role: shellRoleLabel(role) })}
          src={src}
          className="sp-live__frame"
          style={{ height }}
          onLoad={() => {
            setReady(true);
            try {
              const w = iframeRef.current?.contentWindow as (Window & { name?: string }) | null;
              if (w) w.name = `xupply-preview:${role}`;
            } catch {
              // ignore
            }
          }}
        />
      )}
      <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400" style={{ marginTop: 8 }}>
        {t('content.preview.data_note')}
      </p>
    </div>
  );
}
