import { ReactNode, useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { IconClose } from './Icons';

// Pila de modales abiertos: Escape solo cierra el último (el visible encima).
const modalStack: Array<() => void> = [];
let scrollLocks = 0;
let previousOverflow = '';
let previousPaddingRight = '';

export default function Modal({
  title,
  onClose,
  children,
  footer,
  maxWidth = 'max-w-lg',
  zIndex = 99999,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  /** Acciones fijas al pie del modal; el contenido central es el único que hace scroll. */
  footer?: ReactNode;
  maxWidth?: string;
  zIndex?: number;
}) {
  const { t } = useTranslation('ui');
  const titleId = useId();
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (scrollLocks === 0) {
      previousOverflow = document.body.style.overflow;
      previousPaddingRight = document.body.style.paddingRight;
      const scrollbar = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.overflow = 'hidden';
      if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`;
    }
    scrollLocks += 1;
    return () => {
      scrollLocks = Math.max(0, scrollLocks - 1);
      if (scrollLocks === 0) {
        document.body.style.overflow = previousOverflow;
        document.body.style.paddingRight = previousPaddingRight;
      }
    };
  }, []);

  useEffect(() => {
    const close = () => onCloseRef.current();
    modalStack.push(close);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (modalStack[modalStack.length - 1] !== close) return;
      event.preventDefault();
      event.stopPropagation();
      close();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      const index = modalStack.lastIndexOf(close);
      if (index >= 0) modalStack.splice(index, 1);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const modal = (
    <div
      className="fixed inset-0 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm overscroll-contain"
      style={{ zIndex }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onCloseRef.current();
      }}
      role="presentation"
    >
      <div
        className={`relative max-h-[calc(100dvh-2rem)] w-full ${maxWidth} rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-700 dark:bg-slate-900 sm:p-6 ${
          footer ? 'flex flex-col overflow-hidden' : 'overflow-y-auto overscroll-contain'
        }`}
        style={{ zIndex: zIndex + 1 }}
        onMouseDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <div className="mb-4 flex shrink-0 items-start justify-between gap-3 border-b border-slate-200 pb-3 dark:border-slate-800">
          <h3 id={titleId} className="text-lg font-bold text-slate-800 dark:text-white leading-snug pr-1">{title}</h3>
          <button
            type="button"
            onClick={() => onCloseRef.current()}
            className="shrink-0 rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label={t('modal.close')}
          >
            <IconClose className="h-5 w-5" />
          </button>
        </div>
        {footer ? (
          <>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
            <div className="mt-3 shrink-0">{footer}</div>
          </>
        ) : (
          children
        )}
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modal, document.body) : modal;
}
