import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TaskForm from './TaskForm';
import useI18nStore from '../../store/i18nStore';
import useTaskStore from '../../store/taskStore';

describe('TaskForm', () => {
  beforeEach(() => {
    useI18nStore.getState().setLocale('zh');
    useTaskStore.setState({
      tasks: [],
      filters: { category: null, priority: null, status: null, tag: null },
      searchQuery: '',
    });
  });

  it('提交空标题展示校验错误, 不触发 onSubmit', async () => {
    const onSubmit = vi.fn();
    render(<TaskForm onSubmit={onSubmit} submitLabel="创建" />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: '创建' }));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getAllByText(/标题不能为空/).length).toBeGreaterThan(0);
  });

  it('填入标题后可提交, 携带默认值', async () => {
    const onSubmit = vi.fn();
    render(<TaskForm onSubmit={onSubmit} submitLabel="创建" />);
    const user = userEvent.setup();
    await user.type(screen.getByLabelText(/标题/), 'My Task');
    await user.click(screen.getByRole('button', { name: '创建' }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    const input = onSubmit.mock.calls[0][0];
    expect(input.title).toBe('My Task');
    expect(input.priority).toBe('medium');
    expect(input.tags).toEqual([]);
  });

  it('切换优先级后随提交带出', async () => {
    const onSubmit = vi.fn();
    render(<TaskForm onSubmit={onSubmit} submitLabel="创建" />);
    const user = userEvent.setup();
    await user.type(screen.getByLabelText(/标题/), 'x');
    await user.click(screen.getByRole('button', { name: /高/ }));
    await user.click(screen.getByRole('button', { name: '创建' }));
    expect(onSubmit.mock.calls[0][0].priority).toBe('high');
  });

  it('取消按钮触发 onCancel', async () => {
    const onCancel = vi.fn();
    render(<TaskForm onSubmit={() => {}} onCancel={onCancel} submitLabel="保存" />);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /^取消$/ }));
    expect(onCancel).toHaveBeenCalled();
  });
});
