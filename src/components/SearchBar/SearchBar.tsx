import { useEffect, useState } from 'react';
import useTaskStore, { selectSearchQuery } from '../../store/taskStore';
import { useT } from '../../store/i18nStore';

const DEBOUNCE_MS = 180;

export default function SearchBar() {
  const t = useT();
  const searchQuery = useTaskStore(selectSearchQuery);
  const setSearchQuery = useTaskStore((s) => s.setSearchQuery);
  const [value, setValue] = useState(searchQuery);

  // 跟随 store 外部变更（例如清除筛选）
  useEffect(() => {
    setValue(searchQuery);
  }, [searchQuery]);

  // 防抖写入 store，避免每次按键触发大量重渲染
  useEffect(() => {
    if (value === searchQuery) return;
    const t = setTimeout(() => setSearchQuery(value), DEBOUNCE_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <div className="relative">
      <svg
        className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-ink-400 pointer-events-none"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z"
        />
      </svg>
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={t('search.placeholder')}
        className="w-full border-b border-cream-300 dark:border-ink-700 bg-transparent text-ink-900 dark:text-cream-50 placeholder:text-ink-400 dark:placeholder:text-ink-500 pl-10 pr-10 py-3 outline-none transition focus:border-ink-900 dark:focus:border-cream-50"
      />
      {value && (
        <button
          type="button"
          onClick={() => setValue('')}
          aria-label={t('search.clear')}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-700 dark:hover:text-cream-100 p-1"
        >
          ✕
        </button>
      )}
    </div>
  );
}
