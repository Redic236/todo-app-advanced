import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import BatchToolbar from '../../components/BatchToolbar/BatchToolbar';
import DataTools from '../../components/DataTools/DataTools';
import FilterBar from '../../components/FilterBar/FilterBar';
import SearchBar from '../../components/SearchBar/SearchBar';
import Statistics from '../../components/Statistics/Statistics';
import TaskList from '../../components/TaskList/TaskList';
import { useVisibleTasks } from '../../hooks/useVisibleTasks';

export default function Home() {
  const visible = useVisibleTasks();
  const visibleIds = useMemo(() => visible.map((t) => t.id), [visible]);

  return (
    <div className="space-y-5">
      <Statistics />
      <SearchBar />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FilterBar />
        <div className="flex items-center gap-2">
          <DataTools />
          <Link
            to="/tasks/new"
            className="inline-flex items-center gap-1 rounded-lg bg-primary hover:bg-primary-dark active:scale-95 transition text-white px-4 py-2 text-sm font-medium shadow-sm whitespace-nowrap"
          >
            <span className="text-base leading-none">+</span> 新建任务
          </Link>
        </div>
      </div>
      <BatchToolbar visibleIds={visibleIds} />
      <TaskList />
    </div>
  );
}
