import { useRef } from 'react';
import { format } from 'date-fns';
import useTaskStore from '../../store/taskStore';
import useSelectionStore from '../../store/selectionStore';
import { useToast } from '../../store/toastStore';
import { exportTasksJSON, importTasksJSON } from '../../utils/storageUtils';

export default function DataTools() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const tasks = useTaskStore((s) => s.tasks);
  const replaceAll = useTaskStore((s) => s.replaceAll);
  const clearSelection = useSelectionStore((s) => s.clear);
  const toast = useToast();

  const handleExport = () => {
    if (tasks.length === 0) {
      toast.show('当前没有任务可导出', 'error');
      return;
    }
    const json = exportTasksJSON(tasks);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `todo-backup-${format(new Date(), 'yyyyMMdd-HHmmss')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.show(`已导出 ${tasks.length} 个任务`, 'success');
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
        toast.show('文件为空或格式无效', 'error');
        return;
      }

      if (tasks.length > 0) {
        const ok = confirm(
          `当前已有 ${tasks.length} 个任务，将合并 ${imported.length} 个（同 ID 覆盖）。继续？`
        );
        if (!ok) return;
      }

      const byId = new Map(tasks.map((t) => [t.id, t]));
      for (const t of imported) byId.set(t.id, t);
      replaceAll(Array.from(byId.values()));
      clearSelection();
      toast.show(`导入成功：${imported.length} 个任务`, 'success');
    } catch (err) {
      console.error(err);
      toast.show('导入失败：文件读取或解析出错', 'error');
    }
  };

  const btn =
    'inline-flex items-center gap-1.5 border border-cream-300 dark:border-ink-700 bg-cream-50 dark:bg-ink-800 hover:bg-cream-100 dark:hover:bg-ink-700 text-ink-700 dark:text-cream-100 px-3 py-2 text-xs uppercase tracking-widest transition';

  return (
    <div className="flex items-center gap-1">
      <button type="button" onClick={handleExport} title="导出为 JSON 文件" className={btn}>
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
        导出
      </button>
      <button
        type="button"
        onClick={handleImportClick}
        title="从 JSON 文件导入"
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
            d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M17 10l-5-5m0 0l-5 5m5-5v12"
          />
        </svg>
        导入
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
