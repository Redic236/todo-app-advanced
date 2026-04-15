import { useMemo, useState, type FormEvent } from 'react';
import type { Priority, Task } from '../../types/task';
import { validateTaskInput, type TaskInput } from '../../utils/taskUtils';
import { useT } from '../../store/i18nStore';
import useTaskStore, { selectTasks } from '../../store/taskStore';
import TagInput from '../TagInput/TagInput';

interface TaskFormProps {
  initial?: Partial<Task>;
  submitLabel?: string;
  onSubmit: (input: TaskInput) => void;
  onCancel?: () => void;
}

const DEFAULT_CATEGORIES = ['工作', '学习', '生活', '其他'];

const inputClass =
  'w-full border-b border-cream-300 dark:border-ink-700 bg-transparent text-ink-900 dark:text-cream-50 placeholder:text-ink-400 dark:placeholder:text-ink-500 px-0 py-2 outline-none transition focus:border-ink-900 dark:focus:border-cream-50';

const fieldLabel =
  'block text-[10px] uppercase tracking-widest text-ink-500 dark:text-ink-400';

export default function TaskForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
}: TaskFormProps) {
  const t = useT();
  const [title, setTitle] = useState(initial?.title ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [dueDate, setDueDate] = useState(() => {
    const v = initial?.dueDate ?? '';
    if (!v) return '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(v)) return `${v}T23:59:59`;
    return v;
  });
  const [priority, setPriority] = useState<Priority>(initial?.priority ?? 'medium');
  const [category, setCategory] = useState(initial?.category ?? DEFAULT_CATEGORIES[0]);
  const [customCategory, setCustomCategory] = useState('');
  const [useCustomCategory, setUseCustomCategory] = useState(
    !!initial?.category && !DEFAULT_CATEGORIES.includes(initial.category)
  );
  const [tags, setTags] = useState<string[]>(initial?.tags ?? []);
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);

  const allTasks = useTaskStore(selectTasks);
  const tagSuggestions = useMemo(() => {
    const set = new Set<string>();
    for (const tk of allTasks) for (const g of tk.tags) set.add(g);
    return Array.from(set).sort();
  }, [allTasks]);

  const priorityOptions: { value: Priority; labelKey: string; accent: string }[] = [
    { value: 'high', labelKey: 'task.labelHigh', accent: 'text-danger' },
    { value: 'medium', labelKey: 'task.labelMedium', accent: 'text-warning' },
    { value: 'low', labelKey: 'task.labelLow', accent: 'text-ink-500 dark:text-ink-300' },
  ];

  const titleError = touched && !title.trim() ? t('form.titleRequired') : null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);

    const resolvedCategory = useCustomCategory ? customCategory : category;
    const input: TaskInput = {
      title,
      description,
      dueDate,
      priority,
      category: resolvedCategory,
      tags,
    };

    const err = validateTaskInput(input);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    onSubmit(input);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-cream-50 dark:bg-ink-800 border border-cream-200 dark:border-ink-700 p-6 sm:p-8 space-y-7"
      noValidate
    >
      <div className="space-y-1.5">
        <label htmlFor="title" className={fieldLabel}>
          {t('form.title')} <span className="text-danger">*</span>
        </label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={() => setTouched(true)}
          placeholder={t('form.titlePlaceholder')}
          maxLength={200}
          autoFocus
          className={`${inputClass} h-serif text-xl sm:text-2xl ${titleError ? 'border-danger focus:border-danger' : ''}`}
        />
        {titleError && <p className="text-xs text-danger">{titleError}</p>}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="description" className={fieldLabel}>
          {t('form.description')}
        </label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          maxLength={2000}
          placeholder={t('form.descriptionPlaceholder')}
          className={`${inputClass} resize-y`}
        />
        <p className="text-xs text-ink-400 dark:text-ink-500 text-right">
          {description.length}/2000
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="space-y-1.5">
          <label htmlFor="dueDate" className={fieldLabel}>
            {t('task.dueDate')} · {t('task.dueDateHint')}
          </label>
          <input
            id="dueDate"
            type="datetime-local"
            step={1}
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className={inputClass}
          />
        </div>

        <div className="space-y-1.5">
          <span className={fieldLabel}>{t('task.priority')}</span>
          <div className="flex gap-2">
            {priorityOptions.map((opt) => {
              const active = priority === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setPriority(opt.value)}
                  className={`flex-1 border py-2 text-xs uppercase tracking-widest transition ${
                    active
                      ? `border-ink-900 dark:border-cream-50 bg-ink-900 dark:bg-cream-50 text-cream-50 dark:text-ink-900`
                      : `border-cream-300 dark:border-ink-700 hover:border-ink-900 dark:hover:border-cream-50 ${opt.accent}`
                  }`}
                >
                  {t(opt.labelKey)}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className={fieldLabel}>{t('task.category')}</label>
        {!useCustomCategory ? (
          <div className="flex gap-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={`${inputClass} flex-1`}
            >
              {DEFAULT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setUseCustomCategory(true)}
              className="border border-cream-300 dark:border-ink-700 px-3 text-xs uppercase tracking-widest text-ink-600 dark:text-cream-100 hover:bg-cream-100 dark:hover:bg-ink-700 transition"
            >
              {t('form.categoryCustom')}
            </button>
          </div>
        ) : (
          <div className="flex gap-2">
            <input
              type="text"
              value={customCategory}
              onChange={(e) => setCustomCategory(e.target.value)}
              placeholder={t('form.customCategoryPlaceholder')}
              maxLength={20}
              className={`${inputClass} flex-1`}
            />
            <button
              type="button"
              onClick={() => {
                setUseCustomCategory(false);
                setCustomCategory('');
              }}
              className="border border-cream-300 dark:border-ink-700 px-3 text-xs uppercase tracking-widest text-ink-600 dark:text-cream-100 hover:bg-cream-100 dark:hover:bg-ink-700 transition"
            >
              {t('form.categoryCancel')}
            </button>
          </div>
        )}
      </div>

      <div className="space-y-1.5">
        <label className={fieldLabel}>{t('tags.label')}</label>
        <TagInput value={tags} onChange={setTags} suggestions={tagSuggestions} />
      </div>

      {error && (
        <div className="border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger">
          {error}
        </div>
      )}

      <div className="flex items-center justify-stretch sm:justify-end gap-3 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 sm:flex-none px-5 py-2 text-xs uppercase tracking-widest text-ink-600 dark:text-cream-100 hover:bg-cream-100 dark:hover:bg-ink-700 transition border border-cream-300 dark:border-ink-700 sm:border-0"
          >
            {t('form.cancel')}
          </button>
        )}
        <button
          type="submit"
          className="flex-1 sm:flex-none bg-ink-900 dark:bg-cream-50 text-cream-50 dark:text-ink-900 px-6 sm:px-7 py-2.5 text-xs uppercase tracking-widest hover:opacity-90 transition"
        >
          {submitLabel ?? t('form.submitSave')}
        </button>
      </div>
    </form>
  );
}
