import type { Task } from '../types/task';

export function calculateStatistics(tasks: Task[]) {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const pending = total - completed;
  const completionRate = total > 0 ? (completed / total) * 100 : 0;
  return { total, completed, pending, completionRate };
}
