import type { Task } from '../types/task';

const HEADERS = [
  'id',
  'title',
  'description',
  'dueDate',
  'priority',
  'category',
  'tags',
  'subtasksTotal',
  'subtasksDone',
  'subtasks',
  'completed',
  'createdAt',
  'updatedAt',
] as const;

// RFC 4180 字段转义: 含逗号/引号/换行时用双引号包裹, 内部引号 → ""
function escapeField(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function rowToCSV(fields: string[]): string {
  return fields.map(escapeField).join(',');
}

export function tasksToCSV(tasks: Task[]): string {
  const lines: string[] = [];
  lines.push(rowToCSV(HEADERS as unknown as string[]));

  for (const t of tasks) {
    const done = t.subtasks.filter((s) => s.completed).length;
    const subtasksText = t.subtasks
      .map((s) => `${s.completed ? '[x]' : '[ ]'} ${s.title}`)
      .join(' | ');

    lines.push(
      rowToCSV([
        t.id,
        t.title,
        t.description,
        t.dueDate,
        t.priority,
        t.category,
        t.tags.join('; '),
        String(t.subtasks.length),
        String(done),
        subtasksText,
        t.completed ? 'true' : 'false',
        t.createdAt,
        t.updatedAt,
      ])
    );
  }

  return lines.join('\r\n');
}

// 含 UTF-8 BOM, Excel 打开中文不乱码
export function tasksToCSVBlob(tasks: Task[]): Blob {
  const csv = tasksToCSV(tasks);
  const bom = '\uFEFF';
  return new Blob([bom + csv], { type: 'text/csv;charset=utf-8' });
}
