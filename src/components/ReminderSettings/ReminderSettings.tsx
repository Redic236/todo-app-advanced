import { useEffect, useRef, useState } from 'react';
import useReminderStore, {
  detectPermission,
  requestPermission,
} from '../../store/reminderStore';
import { useT } from '../../store/i18nStore';

export default function ReminderSettings() {
  const t = useT();
  const enabled = useReminderStore((s) => s.enabled);
  const leadMinutes = useReminderStore((s) => s.leadMinutes);
  const permission = useReminderStore((s) => s.permission);
  const setEnabled = useReminderStore((s) => s.setEnabled);
  const setLeadMinutes = useReminderStore((s) => s.setLeadMinutes);
  const setPermission = useReminderStore((s) => s.setPermission);
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  // 初始化读取系统权限态
  useEffect(() => {
    setPermission(detectPermission());
  }, [setPermission]);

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

  const handleRequest = async () => {
    const p = await requestPermission();
    if (p === 'granted' && !enabled) setEnabled(true);
  };

  const permissionLabel =
    permission === 'granted'
      ? t('reminder.statusGranted')
      : permission === 'denied'
      ? t('reminder.statusDenied')
      : permission === 'unsupported'
      ? t('reminder.statusUnsupported')
      : t('reminder.statusDefault');

  const permissionTone =
    permission === 'granted'
      ? 'text-success'
      : permission === 'denied' || permission === 'unsupported'
      ? 'text-danger'
      : 'text-ink-500 dark:text-ink-400';

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="dialog"
        aria-expanded={open}
        title={t('reminder.title')}
        className="inline-flex items-center rounded-sm bg-white/10 hover:bg-white/20 active:bg-white/25 transition text-cream-50 p-1.5 relative"
      >
        <svg
          className="w-4 h-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
          />
        </svg>
        {enabled && (
          <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-success" />
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={t('reminder.title')}
          className="absolute right-0 mt-2 w-72 border border-cream-200 dark:border-ink-700 bg-cream-50 dark:bg-ink-800 shadow-lg z-30 p-4 space-y-4 text-ink-800 dark:text-cream-100"
        >
          <div className="flex items-center justify-between">
            <div className="text-[10px] uppercase tracking-widest text-ink-500 dark:text-ink-400">
              {t('reminder.title')}
            </div>
            <span className={`text-xs ${permissionTone}`}>{permissionLabel}</span>
          </div>

          <label className="flex items-center justify-between gap-3 cursor-pointer">
            <span className="text-sm">{enabled ? t('reminder.enabled') : t('reminder.disabled')}</span>
            <span className="relative inline-block w-10 h-5">
              <input
                type="checkbox"
                checked={enabled}
                onChange={(e) => setEnabled(e.target.checked)}
                className="peer sr-only"
              />
              <span className="absolute inset-0 bg-cream-300 dark:bg-ink-600 peer-checked:bg-success transition-colors rounded-full" />
              <span className="absolute top-0.5 left-0.5 w-4 h-4 bg-cream-50 rounded-full transition-transform peer-checked:translate-x-5" />
            </span>
          </label>

          <div className="space-y-1.5">
            <label
              htmlFor="leadMin"
              className="block text-[10px] uppercase tracking-widest text-ink-500 dark:text-ink-400"
            >
              {t('reminder.leadLabel')}
            </label>
            <div className="flex items-center gap-2">
              <input
                id="leadMin"
                type="number"
                min={0}
                max={1440}
                value={leadMinutes}
                onChange={(e) => setLeadMinutes(Number(e.target.value))}
                className="flex-1 border-b border-cream-300 dark:border-ink-700 bg-transparent px-0 py-1 outline-none focus:border-ink-900 dark:focus:border-cream-50 text-sm"
              />
              <span className="text-xs text-ink-500 dark:text-ink-400">min</span>
            </div>
          </div>

          {permission !== 'granted' && permission !== 'unsupported' && (
            <button
              type="button"
              onClick={handleRequest}
              className="w-full bg-ink-900 dark:bg-cream-50 text-cream-50 dark:text-ink-900 px-3 py-2 text-xs uppercase tracking-widest hover:opacity-90 transition"
            >
              {t('reminder.request')}
            </button>
          )}

          {permission === 'denied' && (
            <p className="text-xs text-danger leading-relaxed">
              {t('reminder.deniedHint')}
            </p>
          )}
          {permission === 'unsupported' && (
            <p className="text-xs text-danger leading-relaxed">
              {t('reminder.unsupportedHint')}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
