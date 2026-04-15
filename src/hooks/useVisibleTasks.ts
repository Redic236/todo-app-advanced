import { useMemo } from 'react';
import useTaskStore, {
  selectFilters,
  selectSearchQuery,
  selectTasks,
} from '../store/taskStore';
import { filterTasks } from '../utils/filterUtils';
import { PRIORITY_ORDER } from '../utils/taskUtils';
import type { Task } from '../types/task';

export function useVisibleTasks(): Task[] {
  const tasks = useTaskStore(selectTasks);
  const filters = useTaskStore(selectFilters);
  const searchQuery = useTaskStore(selectSearchQuery);

  return useMemo(() => {
    const filtered = filterTasks(tasks, filters, searchQuery);
    return [...filtered].sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      const p = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
      if (p !== 0) return p;
      if (a.dueDate && b.dueDate && a.dueDate !== b.dueDate) {
        return a.dueDate < b.dueDate ? -1 : 1;
      }
      if (a.dueDate && !b.dueDate) return -1;
      if (!a.dueDate && b.dueDate) return 1;
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [tasks, filters, searchQuery]);
}
