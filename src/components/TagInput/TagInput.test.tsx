import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import TagInput from './TagInput';
import useI18nStore from '../../store/i18nStore';

describe('TagInput', () => {
  beforeEach(() => {
    useI18nStore.getState().setLocale('en');
  });

  it('回车添加标签', async () => {
    const onChange = vi.fn();
    render(<TagInput value={[]} onChange={onChange} />);
    const user = userEvent.setup();
    const input = screen.getByPlaceholderText(/Press Enter/i);
    await user.type(input, 'work{Enter}');
    expect(onChange).toHaveBeenCalledWith(['work']);
  });

  it('逗号添加标签', async () => {
    const onChange = vi.fn();
    render(<TagInput value={[]} onChange={onChange} />);
    const user = userEvent.setup();
    await user.type(screen.getByRole('textbox'), 'home,');
    expect(onChange).toHaveBeenCalledWith(['home']);
  });

  it('退格在空输入时删除最后一个标签', async () => {
    const onChange = vi.fn();
    render(<TagInput value={['a', 'b']} onChange={onChange} />);
    const user = userEvent.setup();
    const input = screen.getByRole('textbox');
    input.focus();
    await user.keyboard('{Backspace}');
    expect(onChange).toHaveBeenCalledWith(['a']);
  });

  it('不允许重复标签', async () => {
    const onChange = vi.fn();
    render(<TagInput value={['work']} onChange={onChange} />);
    const user = userEvent.setup();
    await user.type(screen.getByRole('textbox'), 'work{Enter}');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('达到 max 后不再添加', async () => {
    const onChange = vi.fn();
    render(<TagInput value={['a', 'b']} onChange={onChange} max={2} />);
    const user = userEvent.setup();
    await user.type(screen.getByRole('textbox'), 'c{Enter}');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('点击建议加入', async () => {
    const onChange = vi.fn();
    render(<TagInput value={[]} onChange={onChange} suggestions={['idea', 'travel']} />);
    const user = userEvent.setup();
    await user.click(screen.getByText(/\+ idea/));
    expect(onChange).toHaveBeenCalledWith(['idea']);
  });

  it('移除按钮从标签中删除', async () => {
    const onChange = vi.fn();
    render(<TagInput value={['keep', 'drop']} onChange={onChange} />);
    const user = userEvent.setup();
    await user.click(screen.getByLabelText('remove drop'));
    expect(onChange).toHaveBeenCalledWith(['keep']);
  });
});
