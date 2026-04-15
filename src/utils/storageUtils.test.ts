import { describe, expect, it } from 'vitest';
import {
  exportTasksJSON,
  importTasksJSON,
  isTask,
  loadTasks,
  normalizeLoadedTask,
  saveTasks,
  STORAGE_KEYS,
} from './storageUtils';
import { createTask } from './taskUtils';

describe('isTask', () => {
  it('完整结构通过', () => {
    const t = createTask({ title: 'x' });
    expect(isTask(t)).toBe(true);
  });

  it('非对象不通过', () => {
    expect(isTask(null)).toBe(false);
    expect(isTask(undefined)).toBe(false);
    expect(isTask('foo')).toBe(false);
  });

  it('缺字段不通过', () => {
    expect(isTask({ id: '1' })).toBe(false);
  });

  it('允许 tags/subtasks 缺省 (兼容历史数据)', () => {
    const t = createTask({ title: 'x' }) as Partial<ReturnType<typeof createTask>>;
    delete t.tags;
    delete t.subtasks;
    expect(isTask(t)).toBe(true);
  });
});

describe('normalizeLoadedTask', () => {
  it('补齐缺失的 tags 和 subtasks 为空数组', () => {
    const raw = createTask({ title: 'x' }) as Partial<ReturnType<typeof createTask>>;
    delete raw.tags;
    delete raw.subtasks;
    const out = normalizeLoadedTask(raw);
    expect(out?.tags).toEqual([]);
    expect(out?.subtasks).toEqual([]);
  });

  it('非法结构返回 null', () => {
    expect(normalizeLoadedTask({})).toBeNull();
    expect(normalizeLoadedTask(null)).toBeNull();
  });

  it('过滤非字符串 tags', () => {
    const raw = { ...createTask({ title: 'x' }), tags: ['ok', 123, null, 'also'] };
    const out = normalizeLoadedTask(raw);
    expect(out?.tags).toEqual(['ok', 'also']);
  });
});

describe('saveTasks / loadTasks', () => {
  it('写入后可正常读回', () => {
    const t = createTask({ title: 'persisted' });
    saveTasks([t]);
    const loaded = loadTasks();
    expect(loaded).toHaveLength(1);
    expect(loaded[0].title).toBe('persisted');
  });

  it('读无数据返回空数组', () => {
    expect(loadTasks()).toEqual([]);
  });

  it('读损坏数据返回空数组', () => {
    localStorage.setItem(STORAGE_KEYS.TASKS, 'not json');
    expect(loadTasks()).toEqual([]);
  });
});

describe('exportTasksJSON / importTasksJSON', () => {
  it('导出内容可原样导入', () => {
    const t1 = createTask({ title: 'a', tags: ['x'] });
    const t2 = createTask({ title: 'b' });
    const text = exportTasksJSON([t1, t2]);
    const imported = importTasksJSON(text);
    expect(imported).toHaveLength(2);
    expect(imported[0].title).toBe('a');
  });

  it('非数组 JSON 返回空', () => {
    expect(importTasksJSON('{}')).toEqual([]);
  });

  it('非 JSON 返回空', () => {
    expect(importTasksJSON('garbage')).toEqual([]);
  });
});
