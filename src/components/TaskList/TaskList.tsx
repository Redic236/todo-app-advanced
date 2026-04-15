import { Link } from 'react-router-dom';
import useTaskStore from '../../store/taskStore';
import { useVisibleTasks } from '../../hooks/useVisibleTasks';
import TaskItem from '../TaskItem/TaskItem';
import { useT } from '../../store/i18nStore';

export default function TaskList() {
  const t = useT();
  const totalTasks = useTaskStore((s) => s.tasks.length);
  const visible = useVisibleTasks();

  if (totalTasks === 0) {
    return (
      <div className="border border-cream-200 dark:border-ink-700 bg-cream-50 dark:bg-ink-800 p-10 sm:p-14 text-center">
        <div className="h-serif text-2xl sm:text-3xl text-ink-900 dark:text-cream-50 mb-3">
          {t('list.emptyTitle')}
        </div>
        <p className="text-ink-500 dark:text-ink-400 mb-6">{t('list.emptyHint')}</p>
        <Link
          to="/tasks/new"
          className="inline-block bg-ink-900 dark:bg-cream-50 hover:bg-ink-800 dark:hover:bg-cream-100 text-cream-50 dark:text-ink-900 px-6 py-2.5 text-xs uppercase tracking-widest transition"
        >
          {t('list.emptyCta')}
        </Link>
      </div>
    );
  }

  if (visible.length === 0) {
    return (
      <div className="border border-cream-200 dark:border-ink-700 bg-cream-50 dark:bg-ink-800 p-8 sm:p-10 text-center text-ink-500 dark:text-ink-400">
        {t('list.noMatch')}
      </div>
    );
  }

  return (
    <ul className="border border-cream-200 dark:border-ink-700 divide-y divide-cream-200 dark:divide-ink-700">
      {visible.map((task) => (
        <TaskItem key={task.id} task={task} />
      ))}
    </ul>
  );
}
