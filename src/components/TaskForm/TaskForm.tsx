import { useState, type FormEvent } from 'react';
import type { Priority, Task } from '../../types/task';
import { validateTaskInput, type TaskInput } from '../../utils/taskUtils';

interface TaskFormProps {
  initial?: Partial<Task>;
  submitLabel?: string;
  onSubmit: (input: TaskInput) => void;
  onCancel?: () => void;
}

const PRIORITY_OPTIONS: { value: Priority; label: string; color: string }[] = [
  { value: 'high', label: '高', color: 'border-danger text-danger' },
  { value: 'medium', label: '中', color: 'border-warning text-warning' },
  { value: 'low', label: '低', color: 'border-slate-400 text-slate-500' },
];

const DEFAULT_CATEGORIES = ['工作', '学习', '生活', '其他'];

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
    // 兼容旧的仅日期格式 "YYYY-MM-DD" → 补齐为 datetime-local 接受的格式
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

  const titleError =
    touched && !title.trim() ? '任务标题不能为空' : null;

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
      className="bg-white border border-slate-200 rounded-xl p-6 space-y-5 shadow-sm"
      noValidate
    >
      {/* 标题 */}
      <div className="space-y-1.5">
        <label htmlFor="title" className="block text-sm font-medium text-slate-700">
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
          className={`w-full rounded-lg border px-3 py-2 outline-none transition focus:ring-2 focus:ring-primary/30 ${
            titleError
              ? 'border-danger focus:border-danger'
              : 'border-slate-300 focus:border-primary'
          }`}
        />
        {titleError && <p className="text-xs text-danger">{titleError}</p>}
      </div>

      {/* 描述 */}
      <div className="space-y-1.5">
        <label
          htmlFor="description"
          className="block text-sm font-medium text-slate-700"
        >
          描述
        </label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          maxLength={2000}
          placeholder="补充任务细节（可选）"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none transition focus:ring-2 focus:ring-primary/30 focus:border-primary resize-y"
        />
        <p className="text-xs text-slate-400 text-right">
          {description.length}/2000
        </p>
      </div>

      {/* 截止日期 + 优先级 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="dueDate" className="block text-sm font-medium text-slate-700">
            截止时间
          </label>
          <input
            id="dueDate"
            type="datetime-local"
            step={1}
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none transition focus:ring-2 focus:ring-primary/30 focus:border-primary"
          />
          <p className="text-xs text-slate-400">精确到秒</p>
        </div>

        <div className="space-y-1.5">
          <span className="block text-sm font-medium text-slate-700">优先级</span>
          <div className="flex gap-2">
            {PRIORITY_OPTIONS.map((opt) => {
              const active = priority === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setPriority(opt.value)}
                  className={`flex-1 rounded-lg border-2 py-2 text-sm font-medium transition active:scale-95 ${
                    active
                      ? `${opt.color} bg-slate-50`
                      : 'border-slate-200 text-slate-500 hover:border-slate-300'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 分类 */}
      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-slate-700">分类</label>
        {!useCustomCategory ? (
          <div className="flex gap-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 outline-none transition focus:ring-2 focus:ring-primary/30 focus:border-primary bg-white"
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
              className="rounded-lg border border-slate-300 px-3 text-sm text-slate-600 hover:bg-slate-50 transition"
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
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 outline-none transition focus:ring-2 focus:ring-primary/30 focus:border-primary"
            />
            <button
              type="button"
              onClick={() => {
                setUseCustomCategory(false);
                setCustomCategory('');
              }}
              className="rounded-lg border border-slate-300 px-3 text-sm text-slate-600 hover:bg-slate-50 transition"
            >
              取消
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="rounded-lg bg-danger/10 border border-danger/30 px-3 py-2 text-sm text-danger">
          {error}
        </div>
      )}

      {/* 操作按钮 */}
      <div className="flex items-center justify-end gap-3 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 transition"
          >
            取消
          </button>
        )}
        <button
          type="submit"
          className="rounded-lg bg-primary hover:bg-primary-dark active:scale-95 transition text-white px-5 py-2 text-sm font-medium shadow-sm"
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
