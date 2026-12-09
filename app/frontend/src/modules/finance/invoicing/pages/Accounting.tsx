import { useTranslation } from 'react-i18next';
import { toast } from '../../../../shared/utils/feedback';
import { useEffect, useState } from 'react';
import { api } from '../../../../shared/api/client';
import { AccountingTransaction } from '../../../../shared/types';
import { formatMoney, formatDate } from '../../../../shared/utils/constants';
import Modal from '../../../../shared/ui/Modal';
import { useNotifications } from '../../../../shared/context/NotificationContext';

interface Summary {
  ingresos: number;
  egresos: number;
}

export default function Accounting() {
  const { t, i18n } = useTranslation('finance');
  const locale = i18n.language === 'en' ? 'en-US' : 'es-CO';
  const { push } = useNotifications();
  const [transactions, setTransactions] = useState<AccountingTransaction[]>([]);
  const [summary, setSummary] = useState<Summary>({ ingresos: 0, egresos: 0 });
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ type: 'egreso', amount: '', description: '', category: '', payment_method: 'Efectivo' });

  const load = () => {
    api<{ transactions: AccountingTransaction[]; summary: Summary }>('/accounting').then((r) => {
      setTransactions(r.transactions);
      setSummary(r.summary);
    }).catch(console.error);
  };

  useEffect(load, []);

  const submit = async () => {
    try {
      await api('/accounting', {
        method: 'POST',
        body: JSON.stringify({
          type: form.type,
          amount: Number(form.amount),
          description: form.description,
          category: form.category,
          payment_method: form.payment_method,
        }),
      });
      push({ message: t('accounting.feedback.created'), at: new Date().toISOString() });
      setModal(false);
      load();
    } catch (err) {
      toast((err as Error).message, 'error');
    }
  };

  const input = 'w-full rounded border px-3 py-2';
  const paymentMethods = ['Efectivo', 'Tarjeta', 'Nequi', 'PSE', 'Daviplata', 'Credito'];

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-bold">{t('accounting.title')}</h2>
        <button onClick={() => setModal(true)} className="rounded bg-brand px-4 py-2 text-sm text-white">
          {t('accounting.new')}
        </button>
      </div>

      <div className="mb-4 grid grid-cols-2 gap-4 lg:grid-cols-3">
        <div className="rounded-lg border bg-white p-4">
          <p className="text-sm text-gray-500">{t('accounting.income')}</p>
          <p className="text-2xl font-bold text-green-600">{formatMoney(summary.ingresos, locale)}</p>
        </div>
        <div className="rounded-lg border bg-white p-4">
          <p className="text-sm text-gray-500">{t('accounting.expenses')}</p>
          <p className="text-2xl font-bold text-red-600">{formatMoney(summary.egresos, locale)}</p>
        </div>
        <div className="rounded-lg border bg-white p-4">
          <p className="text-sm text-gray-500">{t('accounting.balance')}</p>
          <p className={`text-2xl font-bold ${summary.ingresos - summary.egresos >= 0 ? 'text-brand' : 'text-red-600'}`}>
            {formatMoney(summary.ingresos - summary.egresos, locale)}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border bg-white">
        <table className="w-full text-sm">
          <thead className="border-b bg-gray-50 text-left text-gray-500">
            <tr>
              <th className="px-3 py-2">{t('accounting.table.date')}</th>
              <th className="px-3 py-2">{t('accounting.table.type')}</th>
              <th className="px-3 py-2">{t('accounting.table.description')}</th>
              <th className="px-3 py-2">{t('accounting.table.category')}</th>
              <th className="px-3 py-2 text-right">{t('accounting.table.amount')}</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((tx) => (
              <tr key={tx.id} className="border-b">
                <td className="px-3 py-2 text-xs">{formatDate(tx.transaction_date, locale)}</td>
                <td className="px-3 py-2">
                  <span className={`rounded-full px-2 py-0.5 text-xs ${tx.type === 'ingreso' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {t(`accounting.type.${tx.type}`, { defaultValue: tx.type })}
                  </span>
                </td>
                <td className="px-3 py-2">{tx.description ?? 'â€”'}</td>
                <td className="px-3 py-2">{tx.category ?? 'â€”'}</td>
                <td className={`px-3 py-2 text-right font-medium ${tx.type === 'ingreso' ? 'text-green-600' : 'text-red-600'}`}>
                  {formatMoney(tx.amount, locale)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {transactions.length === 0 && <p className="p-4 text-center text-gray-500">{t('accounting.empty')}</p>}
      </div>

      {modal && (
        <Modal title={t('accounting.modal.title')} onClose={() => setModal(false)}>
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-sm font-medium">{t('accounting.modal.type')}</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className={input}>
                <option value="ingreso">{t('accounting.type.ingreso')}</option>
                <option value="egreso">{t('accounting.type.egreso')}</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">{t('accounting.modal.amount')}</label>
              <input type="number" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className={input} required />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">{t('accounting.modal.description')}</label>
              <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={input} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-sm font-medium">{t('accounting.modal.category')}</label>
                <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={input} />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">{t('accounting.modal.payment_method')}</label>
                <select value={form.payment_method} onChange={(e) => setForm({ ...form, payment_method: e.target.value })} className={input}>
                  {paymentMethods.map((m) => (
                    <option key={m} value={m}>{t(`accounting.payment_methods.${m}`, { defaultValue: m })}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="x-form-actions">
              <button onClick={submit} className="w-full rounded bg-brand py-2 text-white">{t('accounting.modal.save')}</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
