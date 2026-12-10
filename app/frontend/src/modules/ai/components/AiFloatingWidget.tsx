import { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '../../../shared/api/client';
import { IconAi, IconClose } from '../../../shared/ui/Icons';
import { useAuth } from '../../../shared/context/AuthContext';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

interface AgentStatus {
  enabled: boolean;
  model: string | null;
}

type ChatMode = 'general' | 'compras';

// Intenciones de compra en el texto introducido por el usuario (datos de entrada).
const PURCHASE_INTENT_ES = [
  'que debo pedir', 'qué debo pedir', 'comprar', 'comprando', 'orden de compra',
  'proveedor', 'proveedores', 'precio', 'precios', 'reponer', 'stock', 'consumo',
  'ultimo pedido', 'último pedido', 'lo de siempre', 'compras', 'insumo', 'insumos',
  'ahorro', 'skus', 'what should i order',
];

export default function AiFloatingWidget() {
  const { t } = useTranslation('ui');
  const { user } = useAuth();
  // El agente de compras solo aplica a restaurantes (gerente). El proveedor
  // mantiene únicamente el asistente general.
  const canUsePurchaseAgent = user?.role === 'gerente';
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<ChatMode>('general');
  const [agentStatus, setAgentStatus] = useState<AgentStatus | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const generalGreeting = t('ai.greeting.general');
  const comprasGreeting = t('ai.greeting.purchase');

  const quickQuestions = mode === 'compras'
    ? [t('ai.purchaseQuestions.q1'), t('ai.purchaseQuestions.q2'), t('ai.purchaseQuestions.q3'), t('ai.purchaseQuestions.q4')]
    : [t('ai.generalQuestions.q1'), t('ai.generalQuestions.q2'), t('ai.generalQuestions.q3'), t('ai.generalQuestions.q4')];

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, loading]);

  useEffect(() => {
    if (!isOpen) return;
    api<AgentStatus>('/xupai/status', { method: 'GET' })
      .then((s) => setAgentStatus(s))
      .catch(() => setAgentStatus({ enabled: false, model: null }));
  }, [isOpen]);

  const handleOpen = () => {
    setMessages([{ role: 'assistant', content: mode === 'compras' ? comprasGreeting : generalGreeting }]);
    setIsOpen(true);
  };

  const handleClose = () => setIsOpen(false);

  const activateMode = (m: ChatMode) => {
    setMode(m);
    setMessages([{ role: 'assistant', content: m === 'compras' ? comprasGreeting : generalGreeting }]);
  };

  const isPurchaseIntent = (text: string) => {
    const t2 = text.toLowerCase();
    return PURCHASE_INTENT_ES.some((k) => t2.includes(k));
  };

  const sendMessage = async (textToSend?: string) => {
    const queryText = (textToSend || input).trim();
    if (!queryText || loading) return;

    setInput('');
    const history = messages.slice(-24);
    setMessages((prev) => [...prev, { role: 'user', content: queryText }]);
    setLoading(true);

    const useXupai = canUsePurchaseAgent && (mode === 'compras' || isPurchaseIntent(queryText)) && Boolean(agentStatus?.enabled);

    try {
      if (useXupai || (isPurchaseIntent(queryText) && mode === 'compras')) {
        const res = await api<{ reply: string; model: string; draft_created?: boolean }>('/xupai/agent', {
          method: 'POST',
          body: JSON.stringify({ message: queryText, history }),
        });
        const badge = res.draft_created ? ` (${t('ai.draftCreated')})` : '';
        setMessages((prev) => [...prev, { role: 'assistant', content: res.reply + badge }]);
      } else if (isPurchaseIntent(queryText)) {
        const res = await api<{ reply: string; model: string }>('/ai/chat', {
          method: 'POST',
          body: JSON.stringify({
            message: queryText,
            plan: localStorage.getItem('xupply_active_plan') || 'medio',
          }),
        });
        const notice = t('ai.notConfiguredNotice');
        setMessages((prev) => [...prev, { role: 'assistant', content: notice + res.reply }]);
      } else {
        const res = await api<{ reply: string; model: string }>('/ai/chat', {
          method: 'POST',
          body: JSON.stringify({
            message: queryText,
            plan: localStorage.getItem('xupply_active_plan') || 'medio',
          }),
        });
        setMessages((prev) => [...prev, { role: 'assistant', content: res.reply }]);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: t('ai.error') + (err as Error).message,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Botón flotante para abrir el Asistente IA */}
      {!isOpen && (
        <button
          type="button"
          onClick={handleOpen}
          className="fixed bottom-20 lg:bottom-6 right-5 z-40 flex items-center gap-2 rounded-full bg-gradient-to-r from-purple-600 via-indigo-600 to-sky-600 px-4 py-3 text-white shadow-2xl hover:scale-105 active:scale-95 transition-transform duration-200 cursor-pointer border border-white/20"
          title={t('ai.name')}
          aria-label={t('ai.name')}
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20 text-sm">
            <IconAi className="w-3.5 h-3.5 text-amber-300" />
          </span>
          <span className="text-xs font-bold tracking-wide">{t('ai.name')}</span>
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
        </button>
      )}

      {/* Ventana Flotante Inteligente */}
      {isOpen && (
        <div className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 w-[94vw] sm:w-[420px] max-w-md h-[550px] max-h-[85vh] rounded-3xl border border-slate-200 bg-white shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100">
          {/* Header */}
          <div className="p-3.5 bg-gradient-to-r from-indigo-700 via-purple-700 to-sky-700 text-white flex items-center justify-between shadow-sm shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-xl bg-white/15 flex items-center justify-center text-sm font-black border border-white/20">
                <IconAi className="w-4 h-4 text-amber-300" />
              </div>
              <div>
                <h3 className="text-xs sm:text-sm font-bold leading-tight">
                  {mode === 'compras' ? t('ai.header.purchase') : t('ai.name')}
                </h3>
                <p className="text-[10px] text-white/80">
                  {mode === 'compras'
                    ? (agentStatus?.enabled ? t('ai.status.model', { model: agentStatus.model }) : t('ai.status.notConfigured'))
                    : t('ai.status.general')}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="h-7 w-7 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition cursor-pointer"
              title={t('ai.close')}
              aria-label={t('ai.close')}
            >
              <IconClose className="w-4 h-4" />
            </button>
          </div>

          {/* Toggle de modo: General / Compra Inteligente */}
          <div className="px-2 pt-2 bg-white border-b border-slate-100 dark:bg-slate-900 dark:border-slate-800 shrink-0">
            <div className="flex gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
              {(['general', 'compras'] as ChatMode[]).filter((m) => m === 'general' || canUsePurchaseAgent).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => activateMode(m)}
                  className={`flex-1 rounded-lg px-2 py-1 text-[10px] font-bold transition cursor-pointer ${
                    mode === m
                      ? 'bg-white text-indigo-700 shadow-xs dark:bg-slate-700 dark:text-white'
                      : 'text-slate-500 hover:text-slate-700 dark:text-slate-400'
                  }`}
                >
                  {m === 'compras' ? t('ai.mode.purchase') : t('ai.mode.general')}
                </button>
              ))}
            </div>
            {mode === 'compras' && !agentStatus?.enabled && (
              <p className="mt-1 text-center text-[9px] text-amber-600 dark:text-amber-400">
                {t('ai.agentDisabled')}
              </p>
            )}
          </div>

          {/* Quick suggestions chips */}
          <div className="p-2 bg-slate-50 border-b border-slate-100 dark:bg-slate-800/60 dark:border-slate-800 flex gap-1.5 overflow-x-auto no-scrollbar shrink-0">
            {quickQuestions.map((q, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => sendMessage(q)}
                disabled={loading}
                className="whitespace-nowrap rounded-lg bg-white border border-slate-200 px-2 py-1 text-[10px] font-semibold text-slate-700 hover:border-indigo-400 hover:text-indigo-600 transition shadow-2xs dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300 dark:hover:text-white cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs leading-relaxed">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 shadow-xs ${
                    m.role === 'user'
                      ? 'bg-gradient-to-r from-indigo-600 to-sky-600 text-white rounded-br-none'
                      : mode === 'compras'
                        ? 'bg-emerald-50 text-slate-800 border border-emerald-200 rounded-bl-none dark:bg-emerald-900/30 dark:text-emerald-50 dark:border-emerald-800'
                        : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100 rounded-bl-none border border-slate-200/60 dark:border-slate-700'
                  }`}
                >
                  <p className="whitespace-pre-line">{m.content}</p>
                </div>
                <span className="text-[9px] text-slate-400 mt-0.5 px-1">
                  {m.role === 'user' ? t('ai.sender.you') : mode === 'compras' ? t('ai.sender.xupai') : t('ai.sender.xupplyAi')}
                </span>
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-1 text-[11px] text-indigo-500 font-medium">
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-bounce" />
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-bounce [animation-delay:0.2s]" />
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 animate-bounce [animation-delay:0.4s]" />
                <span className="ml-1">{mode === 'compras' ? t('ai.loading.purchase') : t('ai.loading.general')}</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Box */}
          <div className="p-2.5 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={mode === 'compras' ? t('ai.placeholder.purchase') : t('ai.placeholder.general')}
                disabled={loading}
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50 dark:bg-slate-800 dark:border-slate-700 dark:text-white"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white font-bold px-3 py-2 text-xs transition cursor-pointer shadow-sm"
              >
                {t('ai.send')}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
