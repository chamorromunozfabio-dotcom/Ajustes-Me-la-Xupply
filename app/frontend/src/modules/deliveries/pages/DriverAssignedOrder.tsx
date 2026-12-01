import { useCallback, useEffect, useMemo, useState } from 'react';
import { Camera, CheckCircle2, KeyRound, MapPin, Package, Play, RefreshCw, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { api } from '../../../shared/api/client';
import { useAuth } from '../../../shared/context/AuthContext';
import { useSocketSubscription } from '../../../shared/hooks/useSocketSubscription';
import { Delivery, DeliveryDetails } from '../../../shared/types';
import { DELIVERY_STATUS, formatDate } from '../../../shared/utils/constants';
import { errorMessage, toast } from '../../../shared/utils/feedback';
import '../../orders/Orders.css';

type DeliveryFull = Delivery & Partial<DeliveryDetails>;

export default function DriverAssignedOrder() {
  const { user } = useAuth();
  const { t } = useTranslation(['deliveries', 'orders', 'common']);
  const [deliveries, setDeliveries] = useState<DeliveryFull[]>([]);
  const [loading, setLoading] = useState(true);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState('');
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState('');

  const load = useCallback(() => {
    api<DeliveryFull[]>('/deliveries')
      .then((rows) => setDeliveries(Array.isArray(rows) ? rows : []))
      .catch((err) => toast(errorMessage(err), 'error'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);
  useSocketSubscription({ 'delivery:status': load, 'delivery:location': load, 'order:updated': load }, [load]);
  useEffect(() => {
    const timer = window.setInterval(() => { if (document.visibilityState === 'visible') load(); }, 20000);
    return () => window.clearInterval(timer);
  }, [load]);

  const current = useMemo(() => {
    const active = deliveries.filter((d) => !['entregado', 'fallido'].includes(d.status));
    return active.find((d) => d.driver_id === user?.id) || active[0] || deliveries[0] || null;
  }, [deliveries, user?.id]);

  const [detail, setDetail] = useState<DeliveryFull | null>(null);
  useEffect(() => {
    if (!current?.id) { setDetail(null); return; }
    api<DeliveryFull>(`/deliveries/${current.id}`).then(setDetail).catch(() => setDetail(current));
  }, [current?.id]);

  const d = detail || current;

  const changeStatus = async (status: string) => {
    if (!d) return;
    setBusy(status);
    try {
      await api(`/deliveries/${d.id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
      toast(t('list.status_updated', { ns: 'deliveries', status: t(`status.${status}`, { ns: 'deliveries', defaultValue: status }) }), 'success');
      load();
    } catch (err) { toast(errorMessage(err), 'error'); }
    finally { setBusy(''); }
  };

  const confirm = async () => {
    if (!d || !code.trim()) return;
    setBusy('confirm');
    try {
      await api(`/deliveries/${d.id}/confirm`, { method: 'POST', body: JSON.stringify({ confirmation_code: code.trim() }) });
      toast(t('list.confirmed', { ns: 'deliveries' }), 'success');
      setCode('');
      load();
    } catch (err) { toast(errorMessage(err), 'error'); }
    finally { setBusy(''); }
  };

  const stopScan = () => { const v = document.getElementById('driver-qr-video') as HTMLVideoElement | null; const s = (v?.srcObject as MediaStream | null); s?.getTracks().forEach(tr => tr.stop()); if (v) v.srcObject = null; setScanning(false); };
  const startScan = async () => {
    setScanError('');
    const Detector = (window as any).BarcodeDetector;
    if (!Detector) { setScanError(t('confirm.qr_unsupported', { ns: 'deliveries' })); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      setScanning(true);
      const v = document.getElementById('driver-qr-video') as HTMLVideoElement | null;
      if (v) { v.srcObject = stream; await v.play(); }
      const detector = new Detector({ formats: ['qr_code'] });
      const tick = async () => {
        const vv = document.getElementById('driver-qr-video') as HTMLVideoElement | null;
        const st = vv?.srcObject as MediaStream | null;
        if (!st || !vv) return;
        try {
          const codes = await detector.detect(vv);
          const raw = codes?.[0]?.rawValue;
          if (raw) {
            const normalized = String(raw).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
            if (normalized) { setCode(normalized); stopScan(); return; }
          }
        } catch {}
        if ((vv.srcObject as MediaStream | null)) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    } catch (err) { setScanError((err as Error).message); stopScan(); }
  };
  useEffect(() => () => stopScan(), []);

  if (loading) return <div className="ord-detail__state">{t('loading', { ns: 'common', defaultValue: 'Cargando...' })}</div>;
  if (!d) return (
    <div className="x-empty">
      <div className="x-empty__icon"><Package className="w-6 h-6" aria-hidden="true" /></div>
      <h2 className="x-empty__title">{t('empty_driver', { ns: 'orders', defaultValue: 'No tienes pedidos asignados' })}</h2>
      <p className="x-empty__text">{t('driver.no_assigned_hint', { ns: 'deliveries', defaultValue: 'Cuando te asignen un pedido, aparecerá aquí con la información del producto y las acciones de entrega.' })}</p>
      <button type="button" className="x-btn x-btn--primary" onClick={load}><RefreshCw className="w-4 h-4" />{t('refresh', { ns: 'orders', defaultValue: 'Actualizar' })}</button>
    </div>
  );

  const status = DELIVERY_STATUS[d.status];
  const items = d.order_items || d.items || [];
  const canConfirm = ['en_camino', 'llegando'].includes(d.status);

  return (
    <div className="space-y-4">
      <div className="x-card">
        <div className="x-card__head flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-wide">{t('panel.order', { ns: 'deliveries', defaultValue: 'Pedido' })} {d.order_code || d.delivery_code}</p>
            <h2 className="text-lg font-black text-slate-900 dark:text-white">{d.restaurant_name || t('client', { ns: 'orders', defaultValue: 'Cliente' })}</h2>
          </div>
          <span className={`x-badge ${status?.color || ''}`}>{status?.label || d.status}</span>
        </div>
        <div className="x-card__body space-y-4">
          <div className="grid gap-3 sm:grid-cols-2 text-sm">
            <div><p className="text-xs font-bold text-slate-400 uppercase">{t('detail.delivery_location', { ns: 'orders', defaultValue: 'Dirección' })}</p><p className="font-medium text-slate-700 dark:text-slate-200"><MapPin className="inline w-4 h-4 mr-1 text-slate-400" />{d.delivery_address || d.restaurant_address || '—'}</p></div>
            <div><p className="text-xs font-bold text-slate-400 uppercase">{t('detail.schedule', { ns: 'orders', defaultValue: 'Programado' })}</p><p className="font-medium text-slate-700 dark:text-slate-200">{formatDate(d.scheduled_time)}</p></div>
            {d.notes && <div className="sm:col-span-2"><p className="text-xs font-bold text-slate-400 uppercase">{t('detail.notes', { ns: 'orders', defaultValue: 'Notas' })}</p><p className="text-slate-600 dark:text-slate-300">{d.notes}</p></div>}
          </div>

          <div>
            <p className="text-xs font-bold text-slate-400 uppercase mb-2">{t('detail.products', { ns: 'orders', defaultValue: 'Productos' })}</p>
            <div className="grid gap-2">
              {items.length === 0 ? <p className="text-sm text-slate-500">{t('detail.no_items', { ns: 'orders', defaultValue: 'Sin productos' })}</p> : items.map((item: any, idx: number) => (
                <div key={item.id || idx} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 px-3 py-2">
                  <div>
                    <p className="font-semibold text-sm text-slate-800 dark:text-slate-100">{item.name || item.product_name}</p>
                    <p className="text-xs text-slate-500">{item.quantity} {item.unit || ''}</p>
                  </div>
                  {item.subtotal != null && <span className="text-sm font-bold text-slate-700 dark:text-slate-200">${Number(item.subtotal).toLocaleString('es-CO')}</span>}
                </div>
              ))}
            </div>
          </div>

          {d.confirmation_code && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 dark:bg-amber-900/20 dark:border-amber-700 p-3">
              <p className="text-xs font-bold text-amber-700 dark:text-amber-400 uppercase flex items-center gap-1"><KeyRound className="w-4 h-4" />{t('actions.security_key', { ns: 'deliveries' })}</p>
              <p className="text-2xl font-black tracking-widest text-amber-900 dark:text-amber-200 mt-1">{d.confirmation_code}</p>
              <p className="text-xs text-amber-700/80 dark:text-amber-400/80 mt-1">{t('actions.key_hint', { ns: 'deliveries' })}</p>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {d.status === 'asignado' && <button type="button" disabled={busy==='recibido'} onClick={() => changeStatus('recibido')} className="x-btn x-btn--primary"><Play className="w-4 h-4" />{t('actions.mark_received', { ns: 'deliveries' })}</button>}
            {d.status === 'recibido' && <button type="button" disabled={busy==='en_camino'} onClick={() => changeStatus('en_camino')} className="x-btn x-btn--primary"><Play className="w-4 h-4" />{t('actions.start_trip', { ns: 'deliveries' })}</button>}
          </div>

          {canConfirm && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-4 space-y-3">
              <p className="font-bold text-sm text-slate-800 dark:text-white">{t('confirm.button', { ns: 'deliveries', defaultValue: 'Confirmar entrega' })}</p>
              <label className="x-label" htmlFor="driver-delivery-code">{t('confirm.code_label', { ns: 'deliveries' })}</label>
              <input id="driver-delivery-code" className="x-input" value={code} maxLength={8} autoCapitalize="characters" onChange={(e)=>setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,''))} placeholder={t('confirm.code_placeholder', { ns: 'deliveries' })} />
              <div className="flex flex-wrap gap-2">
                <button type="button" className="x-btn" onClick={scanning ? stopScan : startScan}>{scanning ? <X className="w-4 h-4" /> : <Camera className="w-4 h-4" />}{scanning ? t('confirm.stop_scan', { ns: 'deliveries' }) : t('confirm.scan_qr', { ns: 'deliveries' })}</button>
                <button type="button" className="x-btn x-btn--primary" disabled={!code.trim()||busy==='confirm'} onClick={confirm}><CheckCircle2 className="w-4 h-4" />{t('confirm.button', { ns: 'deliveries', defaultValue: 'Confirmar entrega' })}</button>
              </div>
              {scanning && <video id="driver-qr-video" className="w-full rounded-xl border border-slate-200 dark:border-slate-700" muted playsInline autoPlay />}
              {scanError && <p className="text-xs text-rose-600">{scanError}</p>}
              <p className="text-xs text-slate-500">{t('confirm.qr_hint', { ns: 'deliveries' })}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
