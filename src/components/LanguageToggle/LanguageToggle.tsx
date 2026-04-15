import { useEffect, useRef, useState } from 'react';
import useI18nStore from '../../store/i18nStore';
import { LOCALES, type Locale } from '../../i18n/locales';

export default function LanguageToggle() {
  const locale = useI18nStore((s) => s.locale);
  const setLocale = useI18nStore((s) => s.setLocale);
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  const current = LOCALES.find((l) => l.value === locale) ?? LOCALES[0];

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const pick = (value: Locale) => {
    setLocale(value);
    setOpen(false);
  };

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="inline-flex items-center gap-1.5 rounded-sm bg-white/10 hover:bg-white/20 active:bg-white/25 transition text-cream-50 px-3 py-1.5 text-xs uppercase tracking-widest"
      >
        <span aria-hidden>{current.short}</span>
        <svg
          className={`w-3 h-3 transition-transform ${open ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute right-0 mt-2 w-36 border border-cream-200 dark:border-ink-700 bg-cream-50 dark:bg-ink-800 shadow-lg overflow-hidden z-20"
        >
          {LOCALES.map((opt) => {
            const active = opt.value === locale;
            return (
              <li key={opt.value}>
                <button
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => pick(opt.value)}
                  className={`w-full flex items-center justify-between px-3 py-2 text-left text-sm transition ${
                    active
                      ? 'bg-ink-900 text-cream-50 dark:bg-cream-50 dark:text-ink-900'
                      : 'text-ink-700 dark:text-cream-100 hover:bg-cream-100 dark:hover:bg-ink-700'
                  }`}
                >
                  <span>{opt.label}</span>
                  {active && (
                    <svg
                      className="w-3.5 h-3.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="3"
                      aria-hidden
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
