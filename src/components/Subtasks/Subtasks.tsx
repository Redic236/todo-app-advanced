import { useState, type KeyboardEvent } from 'react';
import useTaskStore from '../../store/taskStore';
import { useT } from '../../store/i18nStore';
import { subtaskProgress } from '../../utils/taskUtils';
import type { Subtask } from '../../types/task';

interface SubtasksProps {
  taskId: string;
  subtasks: Subtask[];
}

export default function Subtasks({ taskId, subtasks }: SubtasksProps) {
  const t = useT();
  const addSubtask = useTaskStore((s) => s.addSubtask);
  const toggleSubtask = useTaskStore((s) => s.toggleSubtask);
  const updateSubtask = useTaskStore((s) => s.updateSubtask);
  const deleteSubtask = useTaskStore((s) => s.deleteSubtask);
  const [draft, setDraft] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');

  const progress = subtaskProgress(subtasks);

  const handleAdd = () => {
    if (!draft.trim()) return;
    addSubtask(taskId, draft);
    setDraft('');
  };

  const handleAddKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAdd();
    }
  };

  const startEdit = (s: Subtask) => {
    setEditingId(s.id);
    setEditDraft(s.title);
  };

  const saveEdit = () => {
    if (editingId && editDraft.trim()) {
      updateSubtask(taskId, editingId, editDraft);
    }
    setEditingId(null);
    setEditDraft('');
  };

  const handleEditKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') saveEdit();
    else if (e.key === 'Escape') {
      setEditingId(null);
      setEditDraft('');
    }
  };

  return (
    <section className="space-y-3">
      <div className="flex items-baseline justify-between gap-3">
        <div className="text-[10px] uppercase tracking-widest text-ink-500 dark:text-ink-400">
          {t('subtasks.label')}
        </div>
        {progress.total > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-ink-500 dark:text-ink-400">
              {t('subtasks.progress', { done: progress.done, total: progress.total })}
            </span>
            <div className="w-20 h-[3px] bg-cream-200 dark:bg-ink-700 overflow-hidden">
              <div
                className="h-full bg-ink-900 dark:bg-cream-50 transition-all"
                style={{ width: `${progress.percent}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {subtasks.length === 0 ? (
        <p className="text-sm text-ink-400 dark:text-ink-500 italic">{t('subtasks.empty')}</p>
      ) : (
        <ul className="space-y-1">
          {subtasks.map((s) => (
            <li key={s.id} className="group flex items-center gap-3 py-1.5">
              <label className="relative flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={s.completed}
                  onChange={() => toggleSubtask(taskId, s.id)}
                  className="peer sr-only"
                />
                <span className="w-4 h-4 rounded-full border border-ink-400 dark:border-ink-500 peer-checked:bg-success peer-checked:border-success transition flex items-center justify-center">
                  {s.completed && (
                    <svg
                      className="w-2.5 h-2.5 text-white"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="3"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  )}
                </span>
              </label>

              {editingId === s.id ? (
                <input
                  autoFocus
                  value={editDraft}
                  onChange={(e) => setEditDraft(e.target.value)}
                  onBlur={saveEdit}
                  onKeyDown={handleEditKey}
                  className="flex-1 bg-transparent border-b border-ink-900 dark:border-cream-50 outline-none text-sm py-0.5"
                />
              ) : (
                <button
                  type="button"
                  onDoubleClick={() => startEdit(s)}
                  className={`flex-1 text-left text-sm truncate ${
                    s.completed
                      ? 'line-through text-ink-400 dark:text-ink-500'
                      : 'text-ink-800 dark:text-cream-100'
                  }`}
                >
                  {s.title}
                </button>
              )}

              <button
                type="button"
                onClick={() => startEdit(s)}
                className="sm:opacity-0 opacity-50 group-hover:opacity-100 text-[10px] uppercase tracking-widest text-ink-500 hover:text-ink-900 dark:hover:text-cream-50 transition"
              >
                edit
              </button>
              <button
                type="button"
                onClick={() => deleteSubtask(taskId, s.id)}
                aria-label={t('subtasks.remove')}
                className="sm:opacity-0 opacity-50 group-hover:opacity-100 text-ink-400 hover:text-danger transition p-1"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="flex items-center gap-2 border-t border-cream-200 dark:border-ink-700 pt-3">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleAddKey}
          placeholder={t('subtasks.placeholder')}
          maxLength={200}
          className="flex-1 bg-transparent outline-none text-sm text-ink-900 dark:text-cream-50 placeholder:text-ink-400 dark:placeholder:text-ink-500 border-b border-cream-300 dark:border-ink-700 focus:border-ink-900 dark:focus:border-cream-50 py-1.5 transition"
        />
        <button
          type="button"
          onClick={handleAdd}
          disabled={!draft.trim()}
          className="text-xs uppercase tracking-widest px-3 py-1.5 bg-ink-900 dark:bg-cream-50 text-cream-50 dark:text-ink-900 hover:opacity-90 transition disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {t('subtasks.add')}
        </button>
      </div>
    </section>
  );
}
