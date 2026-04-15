import { memo } from 'react';
import { Link } from 'react-router-dom';
import type { Priority, Task } from '../../types/task';
import useTaskStore from '../../store/taskStore';
import useSelectionStore from '../../store/selectionStore';
import { getDueInfo } from '../../utils/dateUtils';
import { subtaskProgress } from '../../utils/taskUtils';
import { useT } from '../../store/i18nStore';

const PRIORITY_STYLES: Record<Priority, { dot: string; text: string }> = {
  high: { dot: 'bg-danger', text: 'text-danger' },
  medium: { dot: 'bg-warning', text: 'text-warning' },
  low: { dot: 'bg-ink-400', text: 'text-ink-500 dark:text-ink-400' },
};

const PRIORITY_LABEL_KEY: Record<Priority, string> = {
  high: 'filter.priorityHigh',
  medium: 'filter.priorityMedium',
  low: 'filter.priorityLow',
};

const DUE_TONE: Record<string, string> = {
  overdue: 'text-danger font-medium',
  today: 'text-ink-900 dark:text-cream-50 font-medium',
  soon: 'text-warning',
  normal: 'text-ink-500 dark:text-ink-400',
  none: 'text-ink-400 dark:text-ink-500',
};

interface TaskItemProps {
  task: Task;
}

function TaskItem({ task }: TaskItemProps) {
  const t = useT();
  const toggleTask = useTaskStore((s) => s.toggleTask);
  const deleteTask = useTaskStore((s) => s.deleteTask);
  const isSelected = useSelectionStore((s) => s.selectedIds.has(task.id));
  const hasAnySelection = useSelectionStore((s) => s.selectedIds.size > 0);
  const toggleSelect = useSelectionStore((s) => s.toggle);

  const priority = PRIORITY_STYLES[task.priority];
  const due = getDueInfo(task.dueDate, task.completed, {
    today: t('due.today'),
    tomorrow: t('due.tomorrow'),
    overdue: t('due.overdue'),
  });
  const sub = subtaskProgress(task.subtasks);

  return (
    <li
      className={`group relative p-5 flex items-start gap-4 transition ${
        isSelected
          ? 'bg-cream-100 dark:bg-ink-700'
          : task.completed
          ? 'bg-cream-50 dark:bg-ink-800 opacity-60'
          : 'bg-cream-50 dark:bg-ink-800 hover:bg-cream-100/50 dark:hover:bg-ink-700/50'
      }`}
    >
      <label
        className={`flex items-center pt-1 cursor-pointer transition ${
          hasAnySelection || isSelected
            ? 'opacity-100'
            : 'sm:opacity-0 opacity-40 group-hover:opacity-100 focus-within:opacity-100'
        }`}
        aria-label={t('batch.selectAll')}
      >
        <input
          type="checkbox"
          checked={isSelected}
          onChange={() => toggleSelect(task.id)}
          className="peer sr-only"
        />
        <span className="w-4 h-4 rounded-sm border border-ink-400 dark:border-ink-500 peer-checked:bg-ink-900 peer-checked:border-ink-900 dark:peer-checked:bg-cream-50 dark:peer-checked:border-cream-50 transition flex items-center justify-center">
          {isSelected && (
            <svg
              className="w-3 h-3 text-cream-50 dark:text-ink-900"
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

      <label className="relative flex items-center pt-1 cursor-pointer">
        <input
          type="checkbox"
          checked={task.completed}
          onChange={() => toggleTask(task.id)}
          className="peer sr-only"
        />
        <span className="w-5 h-5 rounded-full border border-ink-400 dark:border-ink-500 peer-checked:bg-success peer-checked:border-success transition flex items-center justify-center">
          {task.completed && (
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

      <Link to={`/tasks/${task.id}`} className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className={`w-1.5 h-1.5 rounded-full ${priority.dot}`} aria-hidden />
          <h3
            className={`h-serif text-lg sm:text-xl tracking-editorial truncate ${
              task.completed
                ? 'line-through text-ink-400 dark:text-ink-500'
                : 'text-ink-900 dark:text-cream-50'
            }`}
          >
            {task.title}
          </h3>
        </div>
        {task.description && (
          <p className="mt-1.5 text-sm text-ink-500 dark:text-ink-400 line-clamp-2 leading-relaxed">
            {task.description}
          </p>
        )}
        <div className="mt-2.5 flex items-center gap-4 text-xs flex-wrap">
          {task.category && (
            <span className="uppercase tracking-widest text-[10px] text-ink-500 dark:text-ink-400">
              {task.category}
            </span>
          )}
          <span className={`uppercase tracking-widest text-[10px] ${priority.text}`}>
            {t(PRIORITY_LABEL_KEY[task.priority])}
          </span>
          {due.label && <span className={DUE_TONE[due.tone]}>{due.label}</span>}
          {sub.total > 0 && (
            <span className="inline-flex items-center gap-1 text-ink-500 dark:text-ink-400">
              <svg
                className="w-3 h-3"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 5h6a2 2 0 012 2v10a2 2 0 01-2 2H9a2 2 0 01-2-2V7a2 2 0 012-2zM9 9h6M9 13h4"
                />
              </svg>
              {sub.done}/{sub.total}
            </span>
          )}
        </div>
        {task.tags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {task.tags.map((tg) => (
              <span
                key={tg}
                className="text-[10px] px-1.5 py-0.5 border border-cream-300 dark:border-ink-600 text-ink-600 dark:text-ink-300"
              >
                #{tg}
              </span>
            ))}
          </div>
        )}
      </Link>

      <button
        type="button"
        onClick={() => deleteTask(task.id)}
        aria-label={t('detail.deleteTask')}
        className="sm:opacity-0 opacity-60 group-hover:opacity-100 focus:opacity-100 text-ink-400 hover:text-danger transition p-1.5 rounded-sm hover:bg-danger/10"
      >
        <svg
          className="w-4 h-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="1.5"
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
