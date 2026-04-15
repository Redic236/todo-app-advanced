import { useMemo } from 'react';
import useTaskStore, { selectFilters, selectTasks } from '../../store/taskStore';
import type { Priority, TaskFilters } from '../../types/task';

const STATUS_OPTIONS: { value: TaskFilters['status']; label: string }[] = [
  { value: null, label: '全部' },
  { value: 'pending', label: '待办' },
  { value: 'completed', label: '已完成' },
];

const PRIORITY_OPTIONS: { value: Priority | ''; label: string }[] = [
  { value: '', label: '全部优先级' },
  { value: 'high', label: '高' },
  { value: 'medium', label: '中' },
  { value: 'low', label: '低' },
];

export default function FilterBar() {
  const filters = useTaskStore(selectFilters);
  const tasks = useTaskStore(selectTasks);
  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const t of tasks) if (t.category) set.add(t.category);
    return Array.from(set).sort();
  }, [tasks]);
  const setCategory = useTaskStore((s) => s.setCategory);
  const setPriority = useTaskStore((s) => s.setPriority);
  const setStatus = useTaskStore((s) => s.setStatus);
  const resetFilters = useTaskStore((s) => s.resetFilters);

  const isActive =
    filters.category !== null || filters.priority !== null || filters.status !== null;

  const selectClass =
    'rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary';

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-0.5">
        {STATUS_OPTIONS.map((opt) => {
          const active = filters.status === opt.value;
          return (
            <button
              key={opt.label}
              type="button"
              onClick={() => setStatus(opt.value)}
              className={`px-3 py-1.5 text-xs sm:text-sm rounded-md transition ${
                active
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      <select
        value={filters.category ?? ''}
        onChange={(e) => setCategory(e.target.value || null)}
        className={selectClass}
      >
        <option value="">全部分类</option>
        {categories.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>

      <select
        value={filters.priority ?? ''}
        onChange={(e) =>
          setPriority(e.target.value ? (e.target.value as Priority) : null)
        }
        className={selectClass}
      >
        {PRIORITY_OPTIONS.map((opt) => (
          <option key={opt.label} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      {isActive && (
        <button
          type="button"
          onClick={resetFilters}
          className="text-xs text-slate-500 dark:text-slate-400 hover:text-primary transition px-2 py-1"
        >
          清除筛选
        </button>
      )}
    </div>
  );
}
