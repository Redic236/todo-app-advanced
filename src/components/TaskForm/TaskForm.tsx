import { useState, type FormEvent } from 'react';
import type { Priority, Task } from '../../types/task';
import { validateTaskInput, type TaskInput } from '../../utils/taskUtils';

interface TaskFormProps {
  initial?: Partial<Task>;
  submitLabel?: string;
  onSubmit: (input: TaskInput) => void;
  onCancel?: () => void;
}

const PRIORITY_OPTIONS: { value: Priority; label: string; accent: string }[] = [
  { value: 'high', label: '高 · High', accent: 'text-danger' },
  { value: 'medium', label: '中 · Medium', accent: 'text-warning' },
  { value: 'low', label: '低 · Low', accent: 'text-ink-500 dark:text-ink-300' },
];

const DEFAULT_CATEGORIES = ['工作', '学习', '生活', '其他'];

const inputClass =
  'w-full border-b border-cream-300 dark:border-ink-700 bg-transparent text-ink-900 dark:text-cream-50 placeholder:text-ink-400 dark:placeholder:text-ink-500 px-0 py-2 outline-none transition focus:border-ink-900 dark:focus:border-cream-50';

const fieldLabel =
  'block text-[10px] uppercase tracking-widest text-ink-500 dark:text-ink-400';

export default function TaskForm({
  initial,
  submitLabel = '保存任务',
  onSubmit,
  onCancel,
}: TaskFormProps) {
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
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);

  const titleError = touched && !title.trim() ? '任务标题不能为空' : null;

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
      className="bg-cream-50 dark:bg-ink-800 border border-cream-200 dark:border-ink-700 p-8 space-y-7"
      noValidate
    >
      <div className="space-y-1.5">
        <label htmlFor="title" className={fieldLabel}>
          标题 <span className="text-danger">*</span>
        </label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={() => setTouched(true)}
          placeholder="例如：完成周报"
          maxLength={200}
          autoFocus
          className={`${inputClass} h-serif text-2xl ${titleError ? 'border-danger focus:border-danger' : ''}`}
        />
        {titleError && <p className="text-xs text-danger">{titleError}</p>}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="description" className={fieldLabel}>
          描述
        </label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          maxLength={2000}
          placeholder="补充任务细节（可选）"
          className={`${inputClass} resize-y`}
        />
        <p className="text-xs text-ink-400 dark:text-ink-500 text-right">
          {description.length}/2000
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div className="space-y-1.5">
          <label htmlFor="dueDate" className={fieldLabel}>
            截止时间（精确到秒）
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
          <span className={fieldLabel}>优先级</span>
          <div className="flex gap-2">
            {PRIORITY_OPTIONS.map((opt) => {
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
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className={fieldLabel}>分类</label>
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
              自定义
            </button>
          </div>
        ) : (
          <div className="flex gap-2">
            <input
              type="text"
              value={customCategory}
              onChange={(e) => setCustomCategory(e.target.value)}
              placeholder="输入自定义分类"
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
              取消
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger">
          {error}
        </div>
      )}

      <div className="flex items-center justify-end gap-3 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2 text-xs uppercase tracking-widest text-ink-600 dark:text-cream-100 hover:bg-cream-100 dark:hover:bg-ink-700 transition"
          >
            取消
          </button>
        )}
        <button
          type="submit"
          className="bg-ink-900 dark:bg-cream-50 text-cream-50 dark:text-ink-900 px-7 py-2.5 text-xs uppercase tracking-widest hover:opacity-90 transition"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
