import { useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import TaskForm from '../../components/TaskForm/TaskForm';
import Subtasks from '../../components/Subtasks/Subtasks';
import useTaskStore, { selectTaskById } from '../../store/taskStore';
import { useToast } from '../../store/toastStore';
import { useT } from '../../store/i18nStore';
import { formatDateTime, getDueInfo } from '../../utils/dateUtils';
import type { Priority } from '../../types/task';

const PRIORITY_KEY: Record<Priority, string> = {
  high: 'task.labelHigh',
  medium: 'task.labelMedium',
  low: 'task.labelLow',
};
const PRIORITY_CLASS: Record<Priority, string> = {
  high: 'text-danger',
  medium: 'text-warning',
  low: 'text-ink-500 dark:text-ink-400',
};

export default function TaskDetail() {
  const t = useT();
  const { id = '' } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const task = useTaskStore(selectTaskById(id));
  const updateTask = useTaskStore((s) => s.updateTask);
  const deleteTask = useTaskStore((s) => s.deleteTask);
  const toggleTask = useTaskStore((s) => s.toggleTask);
  const toast = useToast();
  const [editing, setEditing] = useState(false);

  if (!task) {
    return (
      <div className="space-y-4 max-w-2xl mx-auto">
        <Link
          to="/"
          className="inline-block text-xs uppercase tracking-widest text-ink-500 dark:text-ink-400 hover:text-ink-900 dark:hover:text-cream-50 transition"
        >
          ← {t('detail.back')}
        </Link>
        <div className="border border-cream-200 dark:border-ink-700 bg-cream-50 dark:bg-ink-800 p-10 text-center text-ink-500 dark:text-ink-400">
          {t('detail.notFound')}
        </div>
      </div>
    );
  }

  const due = getDueInfo(task.dueDate, task.completed, {
    today: t('due.today'),
    tomorrow: t('due.tomorrow'),
    overdue: t('due.overdue'),
  });

  const handleDelete = () => {
    if (confirm(t('detail.confirmDelete'))) {
      deleteTask(task.id);
      toast.show(t('detail.toastDeleted'), 'success');
      navigate('/');
    }
  };

  if (editing) {
    return (
      <div className="space-y-6 max-w-2xl mx-auto">
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="inline-block text-xs uppercase tracking-widest text-ink-500 dark:text-ink-400 hover:text-ink-900 dark:hover:text-cream-50 transition"
          >
            ← {t('detail.back')}
          </button>
          <h1 className="h-serif text-3xl sm:text-4xl text-ink-900 dark:text-cream-50">
            {t('detail.editTitle')}
          </h1>
        </div>
        <TaskForm
          initial={task}
          submitLabel={t('form.submitSave')}
          onSubmit={(input) => {
            updateTask(task.id, input);
            toast.show(t('detail.toastSaved'), 'success');
            setEditing(false);
          }}
          onCancel={() => setEditing(false)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <Link
          to="/"
          className="text-xs uppercase tracking-widest text-ink-500 dark:text-ink-400 hover:text-ink-900 dark:hover:text-cream-50 transition"
        >
          ← {t('detail.back')}
        </Link>
        <button
          type="button"
          onClick={handleDelete}
          className="text-xs uppercase tracking-widest text-danger hover:bg-danger/10 px-3 py-1.5 transition"
        >
          {t('detail.deleteTask')}
        </button>
      </div>

      <article className="border border-cream-200 dark:border-ink-700 bg-cream-50 dark:bg-ink-800 p-6 sm:p-8 space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-ink-500 dark:text-ink-400">
            <span className={PRIORITY_CLASS[task.priority]}>{t(PRIORITY_KEY[task.priority])}</span>
            <span>·</span>
            <span>{task.category}</span>
          </div>
          <h1
            className={`h-serif text-3xl sm:text-5xl leading-tight ${
              task.completed
                ? 'line-through text-ink-400 dark:text-ink-500'
                : 'text-ink-900 dark:text-cream-50'
            }`}
          >
            {task.title}
          </h1>
        </div>

        {task.description ? (
          <p className="text-ink-700 dark:text-cream-100 whitespace-pre-wrap leading-relaxed">
            {task.description}
          </p>
        ) : (
          <p className="text-ink-400 dark:text-ink-500 italic">{t('task.noDescription')}</p>
        )}

        {task.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {task.tags.map((tg) => (
              <span
                key={tg}
                className="text-xs px-2 py-0.5 border border-cream-300 dark:border-ink-600 text-ink-600 dark:text-cream-100"
              >
                #{tg}
              </span>
            ))}
          </div>
        )}

        <Subtasks taskId={task.id} subtasks={task.subtasks} />

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 border-t border-cream-200 dark:border-ink-700 pt-5">
          <Field label={t('task.dueDate')}>
            <span
              className={
                due.tone === 'overdue'
                  ? 'text-danger font-medium'
                  : 'text-ink-700 dark:text-cream-100'
              }
            >
              {due.label || t('task.noDueDate')}
            </span>
          </Field>
          <Field label={t('task.status')}>
            <span className={task.completed ? 'text-success' : 'text-ink-700 dark:text-cream-100'}>
              {task.completed ? t('task.statusDone') : t('task.statusPending')}
            </span>
          </Field>
          <Field label={t('task.createdAt')}>
            <span className="text-ink-600 dark:text-ink-300">{formatDateTime(task.createdAt)}</span>
          </Field>
          <Field label={t('task.updatedAt')}>
            <span className="text-ink-600 dark:text-ink-300">{formatDateTime(task.updatedAt)}</span>
          </Field>
        </dl>

        <div className="flex flex-wrap items-center justify-stretch sm:justify-end gap-3 pt-2">
          {/* mobile: buttons full width; desktop: right-aligned inline */}
          <button
            type="button"
            onClick={() => {
              toggleTask(task.id);
              toast.show(
                task.completed ? t('detail.toastPendingMarked') : t('detail.toastDoneMarked')
              );
            }}
            className="flex-1 sm:flex-none border border-cream-300 dark:border-ink-700 px-5 py-2 text-xs uppercase tracking-widest text-ink-700 dark:text-cream-100 hover:bg-cream-100 dark:hover:bg-ink-700 transition"
          >
            {task.completed ? t('detail.togglePending') : t('detail.toggleDone')}
          </button>
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="flex-1 sm:flex-none bg-ink-900 dark:bg-cream-50 text-cream-50 dark:text-ink-900 px-6 py-2 text-xs uppercase tracking-widest hover:opacity-90 transition"
          >
            {t('detail.edit')}
          </button>
        </div>
      </article>
    </div>
  );
}

interface FieldProps {
  label: string;
  children: ReactNode;
}

function Field({ label, children }: FieldProps) {
  return (
    <div>
      <dt className="text-[10px] uppercase tracking-widest text-ink-500 dark:text-ink-400 mb-1">
        {label}
      </dt>
      <dd>{children}</dd>
    </div>
  );
}
