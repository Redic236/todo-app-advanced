import type { Priority, Subtask, Task } from '../types/task';

export interface TaskInput {
  title: string;
  description?: string;
  dueDate?: string;
  priority?: Priority;
  category?: string;
  tags?: string[];
  subtasks?: Subtask[];
}

export function createTask(input: TaskInput): Task {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    title: input.title.trim(),
    description: input.description?.trim() ?? '',
    dueDate: input.dueDate ?? '',
    priority: input.priority ?? 'medium',
    category: input.category?.trim() ?? '默认',
    tags: normalizeTags(input.tags ?? []),
    subtasks: normalizeSubtasks(input.subtasks ?? []),
    completed: false,
    createdAt: now,
    updatedAt: now,
  };
}

export function normalizeSubtasks(raw: Subtask[]): Subtask[] {
  return raw
    .map((s) => ({
      id: s.id || crypto.randomUUID(),
      title: s.title.trim(),
      completed: !!s.completed,
    }))
    .filter((s) => s.title.length > 0 && s.title.length <= 200);
}

export function createSubtask(title: string): Subtask {
  return { id: crypto.randomUUID(), title: title.trim(), completed: false };
}

export function subtaskProgress(subtasks: Subtask[]): {
  total: number;
  done: number;
  percent: number;
} {
  const total = subtasks.length;
  const done = subtasks.filter((s) => s.completed).length;
  const percent = total > 0 ? (done / total) * 100 : 0;
  return { total, done, percent };
}

export function normalizeTags(raw: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const t of raw) {
    const v = t.trim();
    if (!v) continue;
    if (v.length > 24) continue;
    if (seen.has(v)) continue;
    seen.add(v);
    out.push(v);
  }
  return out;
}

export function touch(task: Task, updates: Partial<Task>): Task {
  return { ...task, ...updates, updatedAt: new Date().toISOString() };
}

export const PRIORITY_ORDER: Record<Priority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export function validateTaskInput(input: TaskInput): string | null {
  if (!input.title || !input.title.trim()) return '任务标题不能为空';
  if (input.title.length > 200) return '任务标题过长（最多 200 字符）';
  if (input.description && input.description.length > 2000) {
    return '任务描述过长（最多 2000 字符）';
  }
  return null;
}
