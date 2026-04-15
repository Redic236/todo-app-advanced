import { useEffect, useRef, useState } from 'react';
import useThemeStore, { type ThemeMode } from '../../store/themeStore';
import { useT } from '../../store/i18nStore';

interface ModeOption {
  value: ThemeMode;
  labelKey: string;
  hintKey: string;
  icon: string;
}

const MODES: ModeOption[] = [
  { value: 'light', labelKey: 'theme.light', hintKey: 'theme.lightHint', icon: '☀' },
  { value: 'dark', labelKey: 'theme.dark', hintKey: 'theme.darkHint', icon: '☾' },
  { value: 'system', labelKey: 'theme.system', hintKey: 'theme.systemHint', icon: '⌂' },
];

export default function ThemeToggle() {
  const t = useT();
  const mode = useThemeStore((s) => s.mode);
  const setMode = useThemeStore((s) => s.setMode);
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  const current = MODES.find((m) => m.value === mode) ?? MODES[0];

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

  const pick = (value: ThemeMode) => {
    setMode(value);
    setOpen(false);
  };

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        title={`${t('theme.title')}: ${t(current.labelKey)}`}
        className="inline-flex items-center gap-1.5 rounded-sm bg-white/10 hover:bg-white/20 active:bg-white/25 transition text-cream-50 px-3 py-1.5 text-xs uppercase tracking-widest"
      >
        <span className="text-base leading-none" aria-hidden>
          {current.icon}
        </span>
        <span className="hidden sm:inline">{t(current.labelKey)}</span>
        <svg
          className={`w-3.5 h-3.5 transition-transform ${open ? 'rotate-180' : ''}`}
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
          aria-label={t('theme.title')}
          className="absolute right-0 mt-2 w-52 border border-cream-200 dark:border-ink-700 bg-cream-50 dark:bg-ink-800 shadow-lg overflow-hidden z-20"
        >
          {MODES.map((opt) => {
            const active = opt.value === mode;
            return (
              <li key={opt.value}>
                <button
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => pick(opt.value)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 text-left text-sm transition ${
                    active
                      ? 'bg-ink-900 text-cream-50 dark:bg-cream-50 dark:text-ink-900'
                      : 'text-ink-700 dark:text-cream-100 hover:bg-cream-100 dark:hover:bg-ink-700'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-sm flex items-center justify-center ${
                      active
                        ? 'bg-cream-50 text-ink-900 dark:bg-ink-900 dark:text-cream-50'
                        : 'bg-cream-100 dark:bg-ink-700 text-ink-600 dark:text-cream-100'
                    }`}
                    aria-hidden
                  >
                    {opt.icon}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block font-medium">{t(opt.labelKey)}</span>
                    <span
                      className={`block text-xs ${
                        active ? 'opacity-80' : 'text-ink-400 dark:text-ink-500'
                      }`}
                    >
                      {t(opt.hintKey)}
                    </span>
                  </span>
                  {active && (
                    <svg
                      className="w-4 h-4 shrink-0"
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
