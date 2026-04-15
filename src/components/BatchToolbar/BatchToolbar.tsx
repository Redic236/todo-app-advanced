import useSelectionStore from '../../store/selectionStore';
import useTaskStore from '../../store/taskStore';
import { useToast } from '../../store/toastStore';
import { useT } from '../../store/i18nStore';

interface BatchToolbarProps {
  visibleIds: string[];
}

export default function BatchToolbar({ visibleIds }: BatchToolbarProps) {
  const t = useT();
  const selectedIds = useSelectionStore((s) => s.selectedIds);
  const selectMany = useSelectionStore((s) => s.selectMany);
  const clearSelection = useSelectionStore((s) => s.clear);
  const toast = useToast();

  const deleteTasks = useTaskStore((s) => s.deleteTasks);
  const markTasksCompleted = useTaskStore((s) => s.markTasksCompleted);
  const clearCompleted = useTaskStore((s) => s.clearCompleted);
  const hasCompleted = useTaskStore((s) => s.tasks.some((tk) => tk.completed));

  const selectedCount = selectedIds.size;
  const allSelected =
    visibleIds.length > 0 && visibleIds.every((id) => selectedIds.has(id));

  const toggleAll = () => {
    if (allSelected) clearSelection();
    else selectMany(visibleIds);
  };

  const handleDelete = () => {
    if (selectedCount === 0) return;
    if (confirm(t('batch.confirmDelete', { n: selectedCount }))) {
      deleteTasks(Array.from(selectedIds));
      toast.show(t('batch.toastDeleted', { n: selectedCount }), 'success');
      clearSelection();
    }
  };

  const handleMark = (completed: boolean) => {
    markTasksCompleted(Array.from(selectedIds), completed);
    toast.show(
      t('batch.toastMarked', {
        n: selectedCount,
        state: completed ? t('batch.stateDone') : t('batch.statePending'),
      })
    );
    clearSelection();
  };

  const handleClearCompleted = () => {
    if (confirm(t('batch.confirmClearCompleted'))) {
      clearCompleted();
      clearSelection();
      toast.show(t('batch.toastClearedCompleted'), 'success');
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
          {t('batch.clearCompleted')}
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2 border border-ink-900 dark:border-cream-50 bg-cream-100/60 dark:bg-ink-700/60 px-4 py-2.5">
      <span className="text-sm text-ink-900 dark:text-cream-50 mr-auto">
        {t('batch.selected', { n: selectedCount })}
      </span>
      <button type="button" onClick={toggleAll} className={ghostBtn}>
        {allSelected ? t('batch.deselectAll') : t('batch.selectAll')}
      </button>
      <button
        type="button"
        onClick={() => handleMark(true)}
        className="text-xs uppercase tracking-widest bg-ink-900 dark:bg-cream-50 text-cream-50 dark:text-ink-900 px-3 py-1.5 hover:opacity-90 transition"
      >
        {t('batch.markDone')}
      </button>
      <button type="button" onClick={() => handleMark(false)} className={ghostBtn}>
        {t('batch.markPending')}
      </button>
      <button
        type="button"
        onClick={handleDelete}
        className="text-xs uppercase tracking-widest bg-danger text-white px-3 py-1.5 hover:opacity-90 transition"
      >
        {t('batch.delete')}
      </button>
      <button
        type="button"
        onClick={clearSelection}
        className="text-xs text-ink-500 dark:text-ink-400 hover:text-ink-900 dark:hover:text-cream-50 px-1"
      >
        {t('batch.cancel')}
      </button>
    </div>
  );
}
