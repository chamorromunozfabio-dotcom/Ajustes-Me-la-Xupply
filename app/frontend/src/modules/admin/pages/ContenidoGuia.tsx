import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  AppWindow,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Globe2,
  ImageOff,
  LockKeyhole,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

export default function ContenidoGuia() {
  const { t } = useTranslation('admin');

  const steps = [
    { title: 'content.guide.workflow.step1Title', text: 'content.guide.workflow.step1Text', icon: Sparkles },
    { title: 'content.guide.workflow.step2Title', text: 'content.guide.workflow.step2Text', icon: AppWindow },
    { title: 'content.guide.workflow.step3Title', text: 'content.guide.workflow.step3Text', icon: CheckCircle2 },
    { title: 'content.guide.workflow.step4Title', text: 'content.guide.workflow.step4Text', icon: Globe2 },
  ];

  const rules = [
    'content.guide.rules.text1',
    'content.guide.rules.text2',
    'content.guide.rules.text3',
    'content.guide.rules.text4',
    'content.guide.rules.text5',
  ];

  const limits = [
    { text: 'content.guide.limits.text1', icon: ImageOff },
    { text: 'content.guide.limits.text2', icon: LockKeyhole },
    { text: 'content.guide.limits.text3', icon: ShieldCheck },
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <header className="relative overflow-hidden rounded-3xl border border-indigo-200/70 bg-gradient-to-br from-indigo-50 via-white to-sky-50 p-5 shadow-sm dark:border-indigo-900/60 dark:from-indigo-950/50 dark:via-slate-900 dark:to-sky-950/50">
        <div className="absolute -right-8 -top-10 h-32 w-32 rounded-full bg-indigo-200/40 blur-2xl dark:bg-indigo-500/10" />
        <div className="relative">
          <Link
            to="/admin/contenido/resumen"
            className="mb-3 inline-flex items-center gap-1.5 text-[11px] font-bold text-indigo-700 transition hover:text-indigo-900 dark:text-indigo-300 dark:hover:text-indigo-200"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t('content.guide.back')}
          </Link>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-indigo-700 dark:text-indigo-300">
            {t('content.guide.eyebrow')}
          </p>
          <h1 className="mt-1 flex items-center gap-2 text-2xl font-black tracking-tight text-slate-900 dark:text-white">
            <BookOpen className="h-6 w-6 shrink-0 text-indigo-600 dark:text-indigo-300" />
            {t('content.guide.title')}
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {t('content.guide.lead')}
          </p>
        </div>
      </header>

      <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
        <h2 className="text-sm font-black text-slate-900 dark:text-white">
          {t('content.guide.workflow.title')}
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {steps.map((step, index) => (
            <article
              key={step.title}
              className="flex gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm dark:bg-slate-900 dark:text-indigo-300">
                <step.icon className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-extrabold uppercase tracking-wide text-slate-400 dark:text-slate-500">
                  {index + 1}
                </p>
                <h3 className="text-xs font-black text-slate-800 dark:text-slate-100">
                  {t(step.title)}
                </h3>
                <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                  {t(step.text)}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
          <h2 className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-300" />
            {t('content.guide.rules.title')}
          </h2>
          <ul className="mt-3 space-y-2.5">
            {rules.map((rule) => (
              <li key={rule} className="flex gap-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                <span>{t(rule)}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
          <h2 className="flex items-center gap-2 text-sm font-black text-slate-900 dark:text-white">
            <ShieldCheck className="h-4 w-4 text-amber-600 dark:text-amber-300" />
            {t('content.guide.limits.title')}
          </h2>
          <ul className="mt-3 space-y-3">
            {limits.map((limit) => (
              <li key={limit.text} className="flex gap-2.5 rounded-2xl bg-slate-50/80 p-3 dark:bg-slate-800/40">
                <limit.icon className="mt-0.5 h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500" />
                <span className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {t(limit.text)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <footer className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {t('content.guide.footer')}
        </p>
      </footer>
    </div>
  );
}
