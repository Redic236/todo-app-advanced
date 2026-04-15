import { describe, expect, it } from 'vitest';
import {
  createSubtask,
  createTask,
  normalizeSubtasks,
  normalizeTags,
  PRIORITY_ORDER,
  subtaskProgress,
  touch,
  validateTaskInput,
} from './taskUtils';

describe('normalizeTags', () => {
  it('去除空白、去重、过滤超长标签', () => {
    const out = normalizeTags(['  work ', 'work', '', '   ', 'a'.repeat(30), 'home']);
    expect(out).toEqual(['work', 'home']);
  });

  it('保持首次出现的顺序', () => {
    expect(normalizeTags(['b', 'a', 'b', 'c'])).toEqual(['b', 'a', 'c']);
  });

  it('空数组返回空数组', () => {
    expect(normalizeTags([])).toEqual([]);
  });
});

describe('normalizeSubtasks', () => {
  it('给无 id 的子任务补齐 id 并裁剪 title', () => {
    const out = normalizeSubtasks([
      { id: '', title: '  a ', completed: false },
      { id: 'x', title: 'b', completed: true },
    ]);
    expect(out).toHaveLength(2);
    expect(out[0].id).not.toBe('');
    expect(out[0].title).toBe('a');
    expect(out[1]).toEqual({ id: 'x', title: 'b', completed: true });
  });

  it('过滤掉空标题', () => {
    const out = normalizeSubtasks([{ id: '1', title: '   ', completed: false }]);
    expect(out).toEqual([]);
  });
});

describe('createTask', () => {
  it('填充默认值并生成时间戳', () => {
    const t = createTask({ title: '  My Task ' });
    expect(t.id).toBeTruthy();
    expect(t.title).toBe('My Task');
    expect(t.description).toBe('');
    expect(t.priority).toBe('medium');
    expect(t.category).toBe('默认');
    expect(t.tags).toEqual([]);
    expect(t.subtasks).toEqual([]);
    expect(t.completed).toBe(false);
    expect(t.createdAt).toBe(t.updatedAt);
  });

  it('透传所有可选字段', () => {
    const t = createTask({
      title: 'x',
      description: 'd',
      dueDate: '2026-12-31T23:59:59',
      priority: 'high',
      category: 'work',
      tags: ['a', 'a', 'b'],
    });
    expect(t.priority).toBe('high');
    expect(t.category).toBe('work');
    expect(t.tags).toEqual(['a', 'b']);
  });
});

describe('touch', () => {
  it('合并字段并刷新 updatedAt', async () => {
    const base = createTask({ title: 'x' });
    const oldUpdated = base.updatedAt;
    await new Promise((r) => setTimeout(r, 10));
    const next = touch(base, { title: 'y' });
    expect(next.title).toBe('y');
    expect(next.updatedAt).not.toBe(oldUpdated);
    expect(next.createdAt).toBe(base.createdAt);
  });
});

describe('validateTaskInput', () => {
  it('标题为空返回错误', () => {
    expect(validateTaskInput({ title: '   ' })).toMatch(/标题/);
  });
  it('标题过长返回错误', () => {
    expect(validateTaskInput({ title: 'x'.repeat(201) })).toMatch(/标题/);
  });
  it('描述过长返回错误', () => {
    expect(validateTaskInput({ title: 'x', description: 'y'.repeat(2001) })).toMatch(/描述/);
  });
  it('正常输入返回 null', () => {
    expect(validateTaskInput({ title: 'hi', description: 'ok' })).toBeNull();
  });
});

describe('subtaskProgress', () => {
  it('空数组返回 0%', () => {
    expect(subtaskProgress([])).toEqual({ total: 0, done: 0, percent: 0 });
  });
  it('正确计算完成比例', () => {
    const s = [
      createSubtask('a'),
      { ...createSubtask('b'), completed: true },
      { ...createSubtask('c'), completed: true },
    ];
    const p = subtaskProgress(s);
    expect(p.total).toBe(3);
    expect(p.done).toBe(2);
    expect(p.percent).toBeCloseTo(66.666, 1);
  });
});

describe('PRIORITY_ORDER', () => {
  it('high < medium < low', () => {
    expect(PRIORITY_ORDER.high).toBeLessThan(PRIORITY_ORDER.medium);
    expect(PRIORITY_ORDER.medium).toBeLessThan(PRIORITY_ORDER.low);
  });
});
