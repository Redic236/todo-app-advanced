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
    'border border-cream-300 dark:border-ink-700 bg-transparent text-ink-800 dark:text-cream-100 px-3 py-1.5 text-sm outline-none focus:border-ink-900 dark:focus:border-cream-50 transition';

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="inline-flex border border-cream-300 dark:border-ink-700">
        {STATUS_OPTIONS.map((opt, i) => {
          const active = filters.status === opt.value;
          return (
            <button
              key={opt.label}
              type="button"
              onClick={() => setStatus(opt.value)}
              className={`px-4 py-1.5 text-xs sm:text-sm uppercase tracking-widest transition ${
                i > 0 ? 'border-l border-cream-300 dark:border-ink-700' : ''
              } ${
                active
                  ? 'bg-ink-900 dark:bg-cream-50 text-cream-50 dark:text-ink-900'
                  : 'text-ink-600 dark:text-ink-300 hover:bg-cream-100 dark:hover:bg-ink-700'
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
          className="text-xs uppercase tracking-widest text-ink-500 dark:text-ink-400 hover:text-ink-900 dark:hover:text-cream-50 transition px-2 py-1"
        >
          清除
        </button>
      )}
    </div>
  );
}
