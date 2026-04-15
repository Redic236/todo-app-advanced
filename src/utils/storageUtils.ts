import type { Task } from '../types/task';

export const STORAGE_KEYS = {
  TASKS: 'todo.tasks',
  CATEGORIES: 'todo.categories',
} as const;

const isBrowser = typeof window !== 'undefined' && !!window.localStorage;

export function readJSON<T>(key: string, fallback: T): T {
  if (!isBrowser) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch (err) {
    console.warn(`[storage] failed to parse "${key}":`, err);
    return fallback;
  }
}

export function writeJSON<T>(key: string, value: T): boolean {
  if (!isBrowser) return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    // QuotaExceededError 等
    console.error(`[storage] failed to write "${key}":`, err);
    return false;
  }
}

export function removeKey(key: string): void {
  if (!isBrowser) return;
  window.localStorage.removeItem(key);
}

// 估算已用存储大小（字节），用于接近 5MB 阈值时给出提示
export function getStorageUsage(): number {
  if (!isBrowser) return 0;
  let total = 0;
  for (let i = 0; i < window.localStorage.length; i++) {
    const k = window.localStorage.key(i);
    if (!k) continue;
    const v = window.localStorage.getItem(k) ?? '';
    total += k.length + v.length;
  }
  return total * 2; // UTF-16 近似
}

// —— 任务领域辅助 ——

export function isTask(value: unknown): value is Task {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === 'string' &&
    typeof v.title === 'string' &&
    typeof v.description === 'string' &&
    typeof v.dueDate === 'string' &&
    (v.priority === 'high' || v.priority === 'medium' || v.priority === 'low') &&
    typeof v.category === 'string' &&
    typeof v.completed === 'boolean' &&
    typeof v.createdAt === 'string' &&
    typeof v.updatedAt === 'string'
  );
}

export function loadTasks(): Task[] {
  const raw = readJSON<unknown>(STORAGE_KEYS.TASKS, []);
  if (!Array.isArray(raw)) return [];
  return raw.filter(isTask);
}

export function saveTasks(tasks: Task[]): boolean {
  return writeJSON(STORAGE_KEYS.TASKS, tasks);
}

export function exportTasksJSON(tasks: Task[]): string {
  return JSON.stringify(tasks, null, 2);
}

export function importTasksJSON(text: string): Task[] {
  try {
    const parsed = JSON.parse(text);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isTask);
  } catch {
    return [];
  }
}
