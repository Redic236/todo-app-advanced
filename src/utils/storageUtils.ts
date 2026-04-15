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
  const baseOk =
    typeof v.id === 'string' &&
    typeof v.title === 'string' &&
    typeof v.description === 'string' &&
    typeof v.dueDate === 'string' &&
    (v.priority === 'high' || v.priority === 'medium' || v.priority === 'low') &&
    typeof v.category === 'string' &&
    typeof v.completed === 'boolean' &&
    typeof v.createdAt === 'string' &&
    typeof v.updatedAt === 'string';
  if (!baseOk) return false;
  // 可选字段 (迁移期允许缺省)
  if (v.tags !== undefined && !Array.isArray(v.tags)) return false;
  if (v.subtasks !== undefined && !Array.isArray(v.subtasks)) return false;
  return true;
}

// 将历史数据缺失字段补齐
export function normalizeLoadedTask(v: unknown): Task | null {
  if (!isTask(v)) return null;
  const raw = v as unknown as Task & { tags?: unknown; subtasks?: unknown };
  const tags = Array.isArray(raw.tags)
    ? (raw.tags as unknown[]).filter((x): x is string => typeof x === 'string')
    : [];
  const subtasks = Array.isArray(raw.subtasks)
    ? (raw.subtasks as unknown[])
        .filter(
          (x): x is { id: string; title: string; completed: boolean } =>
            !!x &&
            typeof x === 'object' &&
            typeof (x as Record<string, unknown>).id === 'string' &&
            typeof (x as Record<string, unknown>).title === 'string' &&
            typeof (x as Record<string, unknown>).completed === 'boolean'
        )
        .map((s) => ({ id: s.id, title: s.title, completed: s.completed }))
    : [];
  return { ...raw, tags, subtasks };
}

export function loadTasks(): Task[] {
  const raw = readJSON<unknown>(STORAGE_KEYS.TASKS, []);
  if (!Array.isArray(raw)) return [];
  return raw.map(normalizeLoadedTask).filter((t): t is Task => t !== null);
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
    return parsed.map(normalizeLoadedTask).filter((t): t is Task => t !== null);
  } catch {
    return [];
  }
}
