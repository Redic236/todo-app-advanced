import useSelectionStore from '../../store/selectionStore';
import useTaskStore from '../../store/taskStore';
import { useToast } from '../../store/toastStore';

interface BatchToolbarProps {
  visibleIds: string[];
}

export default function BatchToolbar({ visibleIds }: BatchToolbarProps) {
  const selectedIds = useSelectionStore((s) => s.selectedIds);
  const selectMany = useSelectionStore((s) => s.selectMany);
  const clearSelection = useSelectionStore((s) => s.clear);
  const toast = useToast();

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
      toast.show(`已删除 ${selectedCount} 个任务`, 'success');
      clearSelection();
    }
  };

  const handleMark = (completed: boolean) => {
    markTasksCompleted(Array.from(selectedIds), completed);
    toast.show(`已标记 ${selectedCount} 个任务为${completed ? '完成' : '待办'}`);
    clearSelection();
  };

  const handleClearCompleted = () => {
    if (confirm('确定清除所有已完成任务？此操作不可撤销。')) {
      clearCompleted();
      clearSelection();
      toast.show('已清除所有已完成任务', 'success');
    }
  };

  const ghostBtn =
    'text-xs uppercase tracking-widest border border-cream-300 dark:border-ink-700 bg-cream-50 dark:bg-ink-800 text-ink-700 dark:text-cream-100 px-3 py-1.5 hover:bg-cream-100 dark:hover:bg-ink-700 transition';

  if (selectedCount === 0) {
    if (!hasCompleted) return null;
    return (
      <div className="flex items-center justify-end">
        <button
          type="button"
          onClick={handleClearCompleted}
          className="text-xs uppercase tracking-widest text-ink-500 dark:text-ink-400 hover:text-danger transition px-2 py-1"
        >
          清除已完成
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2 border border-ink-900 dark:border-cream-50 bg-cream-100/60 dark:bg-ink-700/60 px-4 py-2.5">
      <span className="text-sm text-ink-900 dark:text-cream-50 mr-auto">
        已选中 <span className="h-serif text-lg">{selectedCount}</span> 项
      </span>
      <button type="button" onClick={toggleAll} className={ghostBtn}>
        {allSelected ? '取消全选' : '全选可见'}
      </button>
      <button
        type="button"
        onClick={() => handleMark(true)}
        className="text-xs uppercase tracking-widest bg-ink-900 dark:bg-cream-50 text-cream-50 dark:text-ink-900 px-3 py-1.5 hover:opacity-90 transition"
      >
        标记完成
      </button>
      <button type="button" onClick={() => handleMark(false)} className={ghostBtn}>
        标记待办
      </button>
      <button
        type="button"
        onClick={handleDelete}
        className="text-xs uppercase tracking-widest bg-danger text-white px-3 py-1.5 hover:opacity-90 transition"
      >
        删除
      </button>
      <button
        type="button"
        onClick={clearSelection}
        className="text-xs text-ink-500 dark:text-ink-400 hover:text-ink-900 dark:hover:text-cream-50 px-1"
      >
        取消
      </button>
    </div>
  );
}
