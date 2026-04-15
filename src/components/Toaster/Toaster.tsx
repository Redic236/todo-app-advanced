import useToastStore, { type ToastTone } from '../../store/toastStore';

const TONE_CLASS: Record<ToastTone, string> = {
  info: 'bg-ink-900 dark:bg-cream-50 text-cream-50 dark:text-ink-900 border-ink-900 dark:border-cream-50',
  success:
    'bg-success text-white border-success',
  error: 'bg-danger text-white border-danger',
};

export default function Toaster() {
  const toasts = useToastStore((s) => s.toasts);
  const dismiss = useToastStore((s) => s.dismiss);

  return (
    <div
      className="fixed bottom-4 left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:right-6 z-50 flex flex-col gap-2 pointer-events-none w-[calc(100%-2rem)] sm:w-auto items-center sm:items-end"
      aria-live="polite"
      aria-atomic="true"
    >
      {toasts.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => dismiss(t.id)}
          className={`pointer-events-auto border px-4 py-2.5 text-sm min-w-[220px] max-w-sm shadow-lg text-left transition ${TONE_CLASS[t.tone]}`}
        >
          {t.message}
        </button>
      ))}
    </div>
  );
}
