import { memo } from 'react';
import { Link } from 'react-router-dom';
import type { Priority, Task } from '../../types/task';
import useTaskStore from '../../store/taskStore';
import useSelectionStore from '../../store/selectionStore';
import { getDueInfo } from '../../utils/dateUtils';

const PRIORITY_STYLES: Record<Priority, { dot: string; label: string; text: string }> = {
  high: { dot: 'bg-danger', label: '高', text: 'text-danger' },
  medium: { dot: 'bg-warning', label: '中', text: 'text-warning' },
  low: { dot: 'bg-slate-400', label: '低', text: 'text-slate-500 dark:text-slate-400' },
};

const DUE_TONE: Record<string, string> = {
  overdue: 'text-danger font-medium',
  today: 'text-primary font-medium',
  soon: 'text-warning',
  normal: 'text-slate-500 dark:text-slate-400',
  none: 'text-slate-400 dark:text-slate-500',
};

interface TaskItemProps {
  task: Task;
}

function TaskItem({ task }: TaskItemProps) {
  const toggleTask = useTaskStore((s) => s.toggleTask);
  const deleteTask = useTaskStore((s) => s.deleteTask);
  const isSelected = useSelectionStore((s) => s.selectedIds.has(task.id));
  const hasAnySelection = useSelectionStore((s) => s.selectedIds.size > 0);
  const toggleSelect = useSelectionStore((s) => s.toggle);

  const priority = PRIORITY_STYLES[task.priority];
  const due = getDueInfo(task.dueDate, task.completed);

  return (
    <li
      className={`group rounded-xl border p-4 flex items-start gap-3 transition hover:shadow-sm ${
        isSelected
          ? 'bg-primary/10 border-primary/40 dark:bg-primary/20'
          : task.completed
          ? 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 opacity-70'
          : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
      }`}
    >
      <label
        className={`flex items-center pt-0.5 cursor-pointer transition ${
          hasAnySelection || isSelected
            ? 'opacity-100'
            : 'opacity-0 group-hover:opacity-100 focus-within:opacity-100'
        }`}
        aria-label="选择任务"
      >
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => toggleSelect(task.id)}
          className="peer sr-only"
        />
        <span className="w-4 h-4 rounded border-2 border-slate-300 dark:border-slate-500 peer-checked:bg-primary peer-checked:border-primary transition flex items-center justify-center">
          {isSelected && (
            <svg
              className="w-3 h-3 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="3"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          )}
        </span>
      </label>

      <label className="relative flex items-center pt-0.5 cursor-pointer">
        <input
          type="checkbox"
          checked={task.completed}
          onChange={() => toggleTask(task.id)}
          className="peer sr-only"
        />
        <span className="w-5 h-5 rounded-md border-2 border-slate-300 dark:border-slate-500 peer-checked:bg-success peer-checked:border-success transition flex items-center justify-center">
          {task.completed && (
            <svg
              className="w-3.5 h-3.5 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="3"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          )}
        </span>
      </label>

      <Link to={`/tasks/${task.id}`} className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`w-2 h-2 rounded-full ${priority.dot}`} aria-hidden />
          <h3
            className={`text-sm sm:text-base font-medium truncate ${
              task.completed
                ? 'line-through text-slate-400 dark:text-slate-500'
                : 'text-slate-800 dark:text-slate-100'
            }`}
          >
            {task.title}
          </h3>
        </div>
        {task.description && (
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
            {task.description}
          </p>
        )}
        <div className="mt-2 flex items-center gap-3 text-xs flex-wrap">
          {task.category && (
            <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
              {task.category}
            </span>
          )}
          <span className={priority.text}>优先级：{priority.label}</span>
          {due.label && <span className={DUE_TONE[due.tone]}>{due.label}</span>}
        </div>
      </Link>

      <button
        type="button"
        onClick={() => deleteTask(task.id)}
        aria-label="删除任务"
        className="opacity-0 group-hover:opacity-100 focus:opacity-100 text-slate-400 hover:text-danger transition p-1.5 rounded-md hover:bg-danger/10"
      >
        <svg
          className="w-4 h-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M1 7h22M9 7V4a1 1 0 011-1h4a1 1 0 011 1v3"
          />
        </svg>
      </button>
    </li>
  );
}

export default memo(TaskItem);
