import { describe, expect, it } from 'vitest';
import { filterTasks } from './filterUtils';
import { createTask } from './taskUtils';
import type { TaskFilters } from '../types/task';

const NO_FILTERS: TaskFilters = {
  category: null,
  priority: null,
  status: null,
  tag: null,
};

function makeTasks() {
  return [
    { ...createTask({ title: 'Buy milk', category: '生活', priority: 'low', tags: ['shop'] }) },
    {
      ...createTask({ title: 'Write report', category: '工作', priority: 'high', tags: ['urgent'] }),
      completed: true,
    },
    { ...createTask({ title: 'Study Rust', category: '学习', priority: 'medium', tags: ['code'] }) },
  ];
}

describe('filterTasks', () => {
  it('无筛选返回全部', () => {
    const t = makeTasks();
    expect(filterTasks(t, NO_FILTERS, '')).toHaveLength(3);
  });

  it('按状态筛选待办', () => {
    const t = makeTasks();
    const res = filterTasks(t, { ...NO_FILTERS, status: 'pending' }, '');
    expect(res.every((x) => !x.completed)).toBe(true);
    expect(res).toHaveLength(2);
  });

  it('按分类筛选', () => {
    const t = makeTasks();
    const res = filterTasks(t, { ...NO_FILTERS, category: '工作' }, '');
    expect(res).toHaveLength(1);
    expect(res[0].category).toBe('工作');
  });

  it('按优先级筛选', () => {
    const t = makeTasks();
    const res = filterTasks(t, { ...NO_FILTERS, priority: 'high' }, '');
    expect(res).toHaveLength(1);
    expect(res[0].priority).toBe('high');
  });

  it('按标签筛选', () => {
    const t = makeTasks();
    const res = filterTasks(t, { ...NO_FILTERS, tag: 'urgent' }, '');
    expect(res).toHaveLength(1);
    expect(res[0].tags).toContain('urgent');
  });

  it('搜索命中标题', () => {
    const t = makeTasks();
    const res = filterTasks(t, NO_FILTERS, 'rust');
    expect(res).toHaveLength(1);
    expect(res[0].title).toMatch(/Rust/);
  });

  it('搜索命中标签', () => {
    const t = makeTasks();
    const res = filterTasks(t, NO_FILTERS, 'shop');
    expect(res).toHaveLength(1);
  });

  it('多条件叠加', () => {
    const t = makeTasks();
    const res = filterTasks(
      t,
      { ...NO_FILTERS, status: 'pending', priority: 'medium' },
      ''
    );
    expect(res).toHaveLength(1);
    expect(res[0].title).toMatch(/Rust/);
  });

  it('所有结果不匹配时返回空', () => {
    const t = makeTasks();
    expect(filterTasks(t, { ...NO_FILTERS, category: 'nonexistent' }, '')).toHaveLength(0);
  });
});
