import { beforeEach, describe, expect, it } from 'vitest';
import useTaskStore from './taskStore';

function reset() {
  useTaskStore.setState({
    tasks: [],
    filters: { category: null, priority: null, status: null, tag: null },
    searchQuery: '',
  });
}

describe('taskStore CRUD', () => {
  beforeEach(reset);

  it('addTask 加到数组开头', () => {
    useTaskStore.getState().addTask({ title: 'first' });
    useTaskStore.getState().addTask({ title: 'second' });
    const tasks = useTaskStore.getState().tasks;
    expect(tasks).toHaveLength(2);
    expect(tasks[0].title).toBe('second');
  });

  it('updateTask 修改字段并更新 updatedAt', async () => {
    const t = useTaskStore.getState().addTask({ title: 'x' });
    await new Promise((r) => setTimeout(r, 5));
    useTaskStore.getState().updateTask(t.id, { title: 'y' });
    const updated = useTaskStore.getState().tasks[0];
    expect(updated.title).toBe('y');
    expect(updated.updatedAt).not.toBe(t.updatedAt);
  });

  it('deleteTask 移除任务', () => {
    const t = useTaskStore.getState().addTask({ title: 'gone' });
    useTaskStore.getState().deleteTask(t.id);
    expect(useTaskStore.getState().tasks).toHaveLength(0);
  });

  it('toggleTask 翻转完成态', () => {
    const t = useTaskStore.getState().addTask({ title: 'x' });
    useTaskStore.getState().toggleTask(t.id);
    expect(useTaskStore.getState().tasks[0].completed).toBe(true);
    useTaskStore.getState().toggleTask(t.id);
    expect(useTaskStore.getState().tasks[0].completed).toBe(false);
  });
});

describe('taskStore subtasks', () => {
  beforeEach(reset);

  it('addSubtask 附加到任务', () => {
    const t = useTaskStore.getState().addTask({ title: 'x' });
    useTaskStore.getState().addSubtask(t.id, '子任务 A');
    useTaskStore.getState().addSubtask(t.id, '子任务 B');
    expect(useTaskStore.getState().tasks[0].subtasks).toHaveLength(2);
  });

  it('addSubtask 空标题被忽略', () => {
    const t = useTaskStore.getState().addTask({ title: 'x' });
    useTaskStore.getState().addSubtask(t.id, '   ');
    expect(useTaskStore.getState().tasks[0].subtasks).toHaveLength(0);
  });

  it('toggleSubtask 翻转状态', () => {
    const t = useTaskStore.getState().addTask({ title: 'x' });
    useTaskStore.getState().addSubtask(t.id, 'a');
    const sid = useTaskStore.getState().tasks[0].subtasks[0].id;
    useTaskStore.getState().toggleSubtask(t.id, sid);
    expect(useTaskStore.getState().tasks[0].subtasks[0].completed).toBe(true);
  });

  it('updateSubtask / deleteSubtask 工作正常', () => {
    const t = useTaskStore.getState().addTask({ title: 'x' });
    useTaskStore.getState().addSubtask(t.id, 'a');
    const sid = useTaskStore.getState().tasks[0].subtasks[0].id;
    useTaskStore.getState().updateSubtask(t.id, sid, 'new title');
    expect(useTaskStore.getState().tasks[0].subtasks[0].title).toBe('new title');
    useTaskStore.getState().deleteSubtask(t.id, sid);
    expect(useTaskStore.getState().tasks[0].subtasks).toHaveLength(0);
  });
});

describe('taskStore batch ops', () => {
  beforeEach(reset);

  it('deleteTasks 批量删除', () => {
    const a = useTaskStore.getState().addTask({ title: 'a' });
    const b = useTaskStore.getState().addTask({ title: 'b' });
    useTaskStore.getState().addTask({ title: 'c' });
    useTaskStore.getState().deleteTasks([a.id, b.id]);
    const tasks = useTaskStore.getState().tasks;
    expect(tasks).toHaveLength(1);
    expect(tasks[0].title).toBe('c');
  });

  it('markTasksCompleted 批量标记', () => {
    const a = useTaskStore.getState().addTask({ title: 'a' });
    const b = useTaskStore.getState().addTask({ title: 'b' });
    useTaskStore.getState().markTasksCompleted([a.id, b.id], true);
    expect(useTaskStore.getState().tasks.every((t) => t.completed)).toBe(true);
  });

  it('clearCompleted 移除所有已完成', () => {
    const a = useTaskStore.getState().addTask({ title: 'a' });
    useTaskStore.getState().addTask({ title: 'b' });
    useTaskStore.getState().toggleTask(a.id);
    useTaskStore.getState().clearCompleted();
    const tasks = useTaskStore.getState().tasks;
    expect(tasks).toHaveLength(1);
    expect(tasks[0].title).toBe('b');
  });
});

describe('taskStore filters & search', () => {
  beforeEach(reset);

  it('setStatus / setCategory / setPriority / setTag', () => {
    const s = useTaskStore.getState();
    s.setStatus('pending');
    s.setCategory('work');
    s.setPriority('high');
    s.setTag('urgent');
    const f = useTaskStore.getState().filters;
    expect(f.status).toBe('pending');
    expect(f.category).toBe('work');
    expect(f.priority).toBe('high');
    expect(f.tag).toBe('urgent');
  });

  it('resetFilters 清空筛选与搜索', () => {
    const s = useTaskStore.getState();
    s.setStatus('pending');
    s.setSearchQuery('hello');
    s.resetFilters();
    const state = useTaskStore.getState();
    expect(state.filters.status).toBeNull();
    expect(state.searchQuery).toBe('');
  });
});
