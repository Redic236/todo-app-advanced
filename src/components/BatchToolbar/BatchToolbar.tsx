import useSelectionStore from '../../store/selectionStore';
import useTaskStore from '../../store/taskStore';

interface BatchToolbarProps {
  visibleIds: string[];
}

export default function BatchToolbar({ visibleIds }: BatchToolbarProps) {
  const selectedIds = useSelectionStore((s) => s.selectedIds);
  const selectMany = useSelectionStore((s) => s.selectMany);
  const clearSelection = useSelectionStore((s) => s.clear);

  const deleteTasks = useTaskStore((s) => s.deleteTasks);
  const markTasksCompleted = useTaskStore((s) => s.markTasksCompleted);
  const clearCompleted = useTaskStore((s) => s.clearCompleted);
  const hasCompleted = useTaskStore((s) => s.tasks.some((t) => t.completed));

  const selectedCount = selectedIds.size;
  const allSelected =
    visibleIds.length > 0 && visibleIds.every((id) => selectedIds.has(id));

  const toggleAll = () => {
    if (allSelected) clearSelection();
    else selectMany(visibleIds);
  };

  const handleDelete = () => {
    if (selectedCount === 0) return;
    if (confirm(`确定删除选中的 ${selectedCount} 个任务？此操作不可撤销。`)) {
      deleteTasks(Array.from(selectedIds));
      clearSelection();
    }
  };

  const handleMark = (completed: boolean) => {
    markTasksCompleted(Array.from(selectedIds), completed);
    clearSelection();
  };

  const handleClearCompleted = () => {
    if (confirm('确定清除所有已完成任务？此操作不可撤销。')) {
      clearCompleted();
      clearSelection();
    }
  };

  const ghostBtn =
    'text-xs rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 px-2.5 py-1 hover:bg-slate-50 dark:hover:bg-slate-700 transition';

  if (selectedCount === 0) {
    if (!hasCompleted) return null;
    return (
      <div className="flex items-center justify-end">
        <button
          type="button"
          onClick={handleClearCompleted}
          className="text-xs text-slate-500 dark:text-slate-400 hover:text-danger transition px-2 py-1"
        >
          清除已完成
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-primary/30 bg-primary/5 dark:bg-primary/10 px-3 py-2">
      <span className="text-sm text-primary font-medium mr-auto">
        已选中 {selectedCount} 项
      </span>
      <button type="button" onClick={toggleAll} className={ghostBtn}>
        {allSelected ? '取消全选' : '全选可见'}
      </button>
      <button
        type="button"
        onClick={() => handleMark(true)}
        className="text-xs rounded-md bg-success text-white px-2.5 py-1 hover:opacity-90 transition"
      >
        标记完成
      </button>
      <button type="button" onClick={() => handleMark(false)} className={ghostBtn}>
        标记待办
      </button>
      <button
        type="button"
        onClick={handleDelete}
        className="text-xs rounded-md bg-danger text-white px-2.5 py-1 hover:opacity-90 transition"
      >
        删除
      </button>
      <button
        type="button"
        onClick={clearSelection}
        className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 px-1"
      >
        取消
      </button>
    </div>
  );
}
