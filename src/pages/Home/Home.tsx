import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import BatchToolbar from '../../components/BatchToolbar/BatchToolbar';
import DataTools from '../../components/DataTools/DataTools';
import FilterBar from '../../components/FilterBar/FilterBar';
import SearchBar from '../../components/SearchBar/SearchBar';
import Statistics from '../../components/Statistics/Statistics';
import TaskList from '../../components/TaskList/TaskList';
import { useVisibleTasks } from '../../hooks/useVisibleTasks';
import { useT } from '../../store/i18nStore';

export default function Home() {
  const t = useT();
  const visible = useVisibleTasks();
  const visibleIds = useMemo(() => visible.map((tk) => tk.id), [visible]);

  return (
    <div className="space-y-6 sm:space-y-8">
      <section className="space-y-2 sm:space-y-3">
        <p className="text-[11px] uppercase tracking-widest text-ink-500 dark:text-ink-400">
          {t('home.overline')}
        </p>
        <h1 className="h-serif text-3xl sm:text-5xl text-ink-900 dark:text-cream-50 leading-tight">
          {t('home.headline')}
        </h1>
      </section>

      <Statistics />

      <SearchBar />

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-cream-200 dark:border-ink-700">
        <FilterBar />
        <div className="flex items-center gap-2 flex-wrap">
          <DataTools />
          <Link
            to="/tasks/new"
            className="inline-flex items-center gap-1 bg-ink-900 dark:bg-cream-50 hover:bg-ink-800 dark:hover:bg-cream-100 transition text-cream-50 dark:text-ink-900 px-5 py-2 text-xs uppercase tracking-widest whitespace-nowrap"
          >
            + {t('list.addTask')}
          </Link>
        </div>
      </div>

      <BatchToolbar visibleIds={visibleIds} />
      <TaskList />
    </div>
  );
}
