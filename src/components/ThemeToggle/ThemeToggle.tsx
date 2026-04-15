import { useEffect, useRef, useState } from 'react';
import useThemeStore, { type ThemeMode } from '../../store/themeStore';

interface ModeOption {
  value: ThemeMode;
  label: string;
  icon: string;
  hint: string;
}

const MODES: ModeOption[] = [
  { value: 'light', label: '浅色', icon: '☀', hint: '始终使用浅色主题' },
  { value: 'dark', label: '深色', icon: '☾', hint: '始终使用深色主题' },
  { value: 'system', label: '跟随系统', icon: '⌂', hint: '随操作系统设置变化' },
];

export default function ThemeToggle() {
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
        title={`主题：${current.label}`}
        className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 hover:bg-white/25 active:bg-white/30 transition text-white px-3 py-1.5 text-sm"
      >
        <span className="text-base leading-none" aria-hidden>
          {current.icon}
        </span>
        <span className="hidden sm:inline">{current.label}</span>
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
          aria-label="选择主题"
          className="absolute right-0 mt-2 w-52 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-lg overflow-hidden z-20"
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
                      ? 'bg-primary/10 text-primary'
                      : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-md flex items-center justify-center ${
                      active
                        ? 'bg-primary text-white'
                        : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                    aria-hidden
                  >
                    {opt.icon}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block font-medium">{opt.label}</span>
                    <span
                      className={`block text-xs ${
                        active ? 'text-primary/80' : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {opt.hint}
                    </span>
                  </span>
                  {active && (
                    <svg
                      className="w-4 h-4 text-primary shrink-0"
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
