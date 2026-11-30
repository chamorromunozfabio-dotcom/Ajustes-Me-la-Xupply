import { useTranslation } from 'react-i18next';
import Modal from './Modal';

interface TermsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function TermsModal({ isOpen, onClose }: TermsModalProps) {
  const { t } = useTranslation('ui');
  if (!isOpen) return null;

  return (
    <Modal title={t('terms.title')} onClose={onClose}>
      <div className="max-h-[65vh] overflow-y-auto pr-2 space-y-4 text-xs text-slate-600 leading-relaxed dark:text-slate-300">
        <div className="rounded-xl bg-sky-50 border border-sky-100 p-3 text-sky-900 dark:bg-sky-950/40 dark:border-sky-800 dark:text-sky-200">
          <p className="font-bold text-sm mb-1">{t('terms.intro.title')}</p>
          <p>{t('terms.intro.body')}</p>
        </div>

        <div>
          <h4 className="font-bold text-slate-800 text-sm mb-1 dark:text-white">{t('terms.sections.purpose.title')}</h4>
          <p>{t('terms.sections.purpose.body')}</p>
        </div>

        <div>
          <h4 className="font-bold text-slate-800 text-sm mb-1 dark:text-white">{t('terms.sections.delivery.title')}</h4>
          <p>
            {t('terms.sections.delivery.before')}{' '}
            <b>{t('terms.sections.delivery.key')}</b>{' '}
            {t('terms.sections.delivery.after')}
          </p>
        </div>

        <div>
          <h4 className="font-bold text-slate-800 text-sm mb-1 dark:text-white">{t('terms.sections.hierarchy.title')}</h4>
          <p>{t('terms.sections.hierarchy.body')}</p>
        </div>

        <div>
          <h4 className="font-bold text-slate-800 text-sm mb-1 dark:text-white">{t('terms.sections.plans.title')}</h4>
          <p>{t('terms.sections.plans.body')}</p>
        </div>

        <div>
          <h4 className="font-bold text-slate-800 text-sm mb-1 dark:text-white">{t('terms.sections.privacy.title')}</h4>
          <p>{t('terms.sections.privacy.body')}</p>
        </div>

        <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-brand hover:bg-brand-dark text-white font-bold px-4 py-2 text-xs transition cursor-pointer shadow-sm"
          >
            {t('terms.accept')}
          </button>
        </div>
      </div>
    </Modal>
  );
}
