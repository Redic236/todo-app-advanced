import { describe, expect, it } from 'vitest';
import { tasksToCSV, tasksToCSVBlob } from './csvUtils';
import { createTask } from './taskUtils';

describe('tasksToCSV', () => {
  it('表头是固定顺序', () => {
    const csv = tasksToCSV([]);
    expect(csv.split('\r\n')[0]).toBe(
      'id,title,description,dueDate,priority,category,tags,subtasksTotal,subtasksDone,subtasks,completed,createdAt,updatedAt'
    );
  });

  it('含逗号/引号/换行的字段被正确转义', () => {
    const t = createTask({ title: 'a, b "c"', description: 'line1\nline2' });
    const csv = tasksToCSV([t]);
    const line = csv.split('\r\n')[1];
    expect(line).toContain('"a, b ""c"""');
    expect(line).toContain('"line1\nline2"');
  });

  it('tags 以分号+空格连接', () => {
    const t = createTask({ title: 't', tags: ['a', 'b', 'c'] });
    const csv = tasksToCSV([t]);
    expect(csv).toContain('a; b; c');
  });

  it('subtasks 展开为带勾选标记的文本', () => {
    const t = createTask({
      title: 't',
      subtasks: [
        { id: '1', title: 'done step', completed: true },
        { id: '2', title: 'todo step', completed: false },
      ],
    });
    const csv = tasksToCSV([t]);
    expect(csv).toContain('[x] done step');
    expect(csv).toContain('[ ] todo step');
  });

  it('空列表只输出表头', () => {
    const csv = tasksToCSV([]);
    expect(csv.split('\r\n')).toHaveLength(1);
  });
});

describe('tasksToCSVBlob', () => {
  it('以 UTF-8 BOM 开头, 让 Excel 识别中文', async () => {
    const t = createTask({ title: '中文标题' });
    const blob = tasksToCSVBlob([t]);
    const bytes = new Uint8Array(await blob.arrayBuffer());
    // EF BB BF = UTF-8 encoded U+FEFF (BOM)
    expect(bytes[0]).toBe(0xef);
    expect(bytes[1]).toBe(0xbb);
    expect(bytes[2]).toBe(0xbf);
    const text = await blob.text();
    expect(text).toContain('中文标题');
    expect(blob.type).toContain('text/csv');
  });
});
