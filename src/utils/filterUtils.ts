import type { Task, TaskFilters } from '../types/task';

export function filterTasks(
  tasks: Task[],
  filters: TaskFilters,
  searchQuery: string
): Task[] {
  const query = searchQuery.trim().toLowerCase();
  return tasks.filter((task) => {
    if (filters.category && task.category !== filters.category) return false;
    if (filters.priority && task.priority !== filters.priority) return false;
    if (filters.status === 'completed' && !task.completed) return false;
    if (filters.status === 'pending' && task.completed) return false;
    if (query) {
      return (
        task.title.toLowerCase().includes(query) ||
        task.description.toLowerCase().includes(query)
      );
    }
    return true;
  });
}
