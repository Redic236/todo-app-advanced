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

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* 状态切换 */}
      <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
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
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* 分类 */}
      <select
        value={filters.category ?? ''}
        onChange={(e) => setCategory(e.target.value || null)}
        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
      >
        <option value="">全部分类</option>
        {categories.map((c) => (
          <option key={c} value={c}>
            {c}
          </option>
        ))}
      </select>

      {/* 优先级 */}
      <select
        value={filters.priority ?? ''}
        onChange={(e) =>
          setPriority(e.target.value ? (e.target.value as Priority) : null)
        }
        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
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
          className="text-xs text-slate-500 hover:text-primary transition px-2 py-1"
        >
          清除筛选
        </button>
      )}
    </div>
  );
}
