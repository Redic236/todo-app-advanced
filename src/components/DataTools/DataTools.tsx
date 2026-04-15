import { useRef } from 'react';
import { format } from 'date-fns';
import useTaskStore from '../../store/taskStore';
import useSelectionStore from '../../store/selectionStore';
import { exportTasksJSON, importTasksJSON } from '../../utils/storageUtils';

export default function DataTools() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const tasks = useTaskStore((s) => s.tasks);
  const replaceAll = useTaskStore((s) => s.replaceAll);
  const clearSelection = useSelectionStore((s) => s.clear);

  const handleExport = () => {
    if (tasks.length === 0) {
      alert('当前没有任务可导出');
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
  };

  const handleImportClick = () => fileInputRef.current?.click();

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // 允许再次选择同一文件
    if (!file) return;

    try {
      const text = await file.text();
      const imported = importTasksJSON(text);
      if (imported.length === 0) {
        alert('文件为空或格式无效，未导入任何任务');
        return;
      }

      const message =
        tasks.length === 0
          ? `将导入 ${imported.length} 个任务，是否继续？`
          : `当前已有 ${tasks.length} 个任务。\n\n` +
            `点击"确定"【合并】新任务（同 ID 覆盖）。\n` +
            `点击"取消"放弃本次导入。\n\n` +
            `共导入 ${imported.length} 个任务。`;

      if (!confirm(message)) return;

      // 合并策略：按 ID 去重，导入数据覆盖同 ID
      const byId = new Map(tasks.map((t) => [t.id, t]));
      for (const t of imported) byId.set(t.id, t);
      replaceAll(Array.from(byId.values()));
      clearSelection();
      alert(`导入成功：${imported.length} 个任务已合并`);
    } catch (err) {
      console.error(err);
      alert('导入失败：文件读取或解析出错');
    }
  };

  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={handleExport}
        title="导出为 JSON 文件"
        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 px-3 py-2 text-sm transition"
      >
        <svg
          className="w-4 h-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="2"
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
        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 px-3 py-2 text-sm transition"
      >
        <svg
          className="w-4 h-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="2"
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
