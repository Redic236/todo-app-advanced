import { useMemo } from 'react';
import useTaskStore, { selectFilters, selectTasks } from '../../store/taskStore';
import type { Priority, TaskFilters } from '../../types/task';
import { useT } from '../../store/i18nStore';

export default function FilterBar() {
  const t = useT();
  const filters = useTaskStore(selectFilters);
  const tasks = useTaskStore(selectTasks);
  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const tk of tasks) if (tk.category) set.add(tk.category);
    return Array.from(set).sort();
  }, [tasks]);
  const tags = useMemo(() => {
    const set = new Set<string>();
    for (const tk of tasks) for (const g of tk.tags) set.add(g);
    return Array.from(set).sort();
  }, [tasks]);
  const setCategory = useTaskStore((s) => s.setCategory);
  const setPriority = useTaskStore((s) => s.setPriority);
  const setStatus = useTaskStore((s) => s.setStatus);
  const setTag = useTaskStore((s) => s.setTag);
  const resetFilters = useTaskStore((s) => s.resetFilters);

  const statusOptions: { value: TaskFilters['status']; label: string }[] = [
    { value: null, label: t('filter.all') },
    { value: 'pending', label: t('filter.pending') },
    { value: 'completed', label: t('filter.completed') },
  ];

  const priorityOptions: { value: Priority | ''; label: string }[] = [
    { value: '', label: t('filter.allPriorities') },
    { value: 'high', label: t('filter.priorityHigh') },
    { value: 'medium', label: t('filter.priorityMedium') },
    { value: 'low', label: t('filter.priorityLow') },
  ];

  const isActive =
    filters.category !== null ||
    filters.priority !== null ||
    filters.status !== null ||
    filters.tag !== null;

  const selectClass =
    'border border-cream-300 dark:border-ink-700 bg-transparent text-ink-800 dark:text-cream-100 px-3 py-1.5 text-sm outline-none focus:border-ink-900 dark:focus:border-cream-50 transition';

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="inline-flex border border-cream-300 dark:border-ink-700">
        {statusOptions.map((opt, i) => {
          const active = filters.status === opt.value;
          return (
            <button
              key={opt.label}
              type="button"
              onClick={() => setStatus(opt.value)}
              className={`px-3 sm:px-4 py-1.5 text-xs sm:text-sm uppercase tracking-widest transition ${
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
        <option value="">{t('filter.allCategories')}</option>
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
        {priorityOptions.map((opt) => (
          <option key={opt.label} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      {tags.length > 0 && (
        <select
          value={filters.tag ?? ''}
          onChange={(e) => setTag(e.target.value || null)}
          className={selectClass}
        >
          <option value="">{t('tags.filterAll')}</option>
          {tags.map((tg) => (
            <option key={tg} value={tg}>
              #{tg}
            </option>
          ))}
        </select>
      )}

      {isActive && (
        <button
          type="button"
          onClick={resetFilters}
          className="text-xs uppercase tracking-widest text-ink-500 dark:text-ink-400 hover:text-ink-900 dark:hover:text-cream-50 transition px-2 py-1"
        >
          {t('filter.clear')}
        </button>
      )}
    </div>
  );
}
