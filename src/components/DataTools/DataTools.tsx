import { useEffect, useRef, useState } from 'react';
import { format } from 'date-fns';
import useTaskStore from '../../store/taskStore';
import useSelectionStore from '../../store/selectionStore';
import { useToast } from '../../store/toastStore';
import { useT } from '../../store/i18nStore';
import { exportTasksJSON, importTasksJSON } from '../../utils/storageUtils';
import { tasksToCSVBlob } from '../../utils/csvUtils';

export default function DataTools() {
  const t = useT();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const tasks = useTaskStore((s) => s.tasks);
  const replaceAll = useTaskStore((s) => s.replaceAll);
  const clearSelection = useSelectionStore((s) => s.clear);
  const toast = useToast();

  useEffect(() => {
    if (!menuOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const download = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportJSON = () => {
    setMenuOpen(false);
    if (tasks.length === 0) {
      toast.show(t('data.exportEmpty'), 'error');
      return;
    }
    const blob = new Blob([exportTasksJSON(tasks)], {
      type: 'application/json;charset=utf-8',
    });
    download(blob, `todo-backup-${format(new Date(), 'yyyyMMdd-HHmmss')}.json`);
    toast.show(t('data.exportDone', { n: tasks.length }), 'success');
  };

  const exportCSV = () => {
    setMenuOpen(false);
    if (tasks.length === 0) {
      toast.show(t('data.exportEmpty'), 'error');
      return;
    }
    download(
      tasksToCSVBlob(tasks),
      `todo-backup-${format(new Date(), 'yyyyMMdd-HHmmss')}.csv`
    );
    toast.show(t('data.exportDone', { n: tasks.length }), 'success');
  };

  const handleImportClick = () => fileInputRef.current?.click();

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const imported = importTasksJSON(text);
      if (imported.length === 0) {
        toast.show(t('data.importInvalid'), 'error');
        return;
      }

      if (tasks.length > 0) {
        const ok = confirm(
          t('data.importConfirm', {
            current: tasks.length,
            incoming: imported.length,
          })
        );
        if (!ok) return;
      }

      const byId = new Map(tasks.map((tk) => [tk.id, tk]));
      for (const tk of imported) byId.set(tk.id, tk);
      replaceAll(Array.from(byId.values()));
      clearSelection();
      toast.show(t('data.importDone', { n: imported.length }), 'success');
    } catch (err) {
      console.error(err);
      toast.show(t('data.importError'), 'error');
    }
  };

  const btn =
    'inline-flex items-center gap-1.5 border border-cream-300 dark:border-ink-700 bg-cream-50 dark:bg-ink-800 hover:bg-cream-100 dark:hover:bg-ink-700 text-ink-700 dark:text-cream-100 px-3 py-2 text-xs uppercase tracking-widest transition';

  return (
    <div ref={wrapRef} className="flex items-center gap-1 relative">
      <button
        type="button"
        onClick={() => setMenuOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        className={btn}
      >
        <svg
          className="w-3.5 h-3.5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5m0 0l5-5m-5 5V4"
          />
        </svg>
        {t('data.export')}
        <svg
          className={`w-3 h-3 transition-transform ${menuOpen ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {menuOpen && (
        <ul
          role="menu"
          className="absolute top-full right-0 mt-1 w-48 border border-cream-200 dark:border-ink-700 bg-cream-50 dark:bg-ink-800 shadow-lg z-20"
        >
          <li>
            <button
              type="button"
              role="menuitem"
              onClick={exportJSON}
              className="w-full text-left px-3 py-2 text-sm text-ink-700 dark:text-cream-100 hover:bg-cream-100 dark:hover:bg-ink-700 transition"
            >
              {t('data.exportJSON')}
            </button>
          </li>
          <li>
            <button
              type="button"
              role="menuitem"
              onClick={exportCSV}
              className="w-full text-left px-3 py-2 text-sm text-ink-700 dark:text-cream-100 hover:bg-cream-100 dark:hover:bg-ink-700 transition"
            >
              {t('data.exportCSV')}
            </button>
          </li>
        </ul>
      )}

      <button type="button" onClick={handleImportClick} className={btn}>
        <svg
          className="w-3.5 h-3.5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M17 10l-5-5m0 0l-5 5m5-5v12"
          />
        </svg>
        {t('data.import')}
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={handleFile}
      />
    </div>
  );
}
