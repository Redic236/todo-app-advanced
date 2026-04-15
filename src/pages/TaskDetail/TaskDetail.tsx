import { useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import TaskForm from '../../components/TaskForm/TaskForm';
import useTaskStore, { selectTaskById } from '../../store/taskStore';
import { useToast } from '../../store/toastStore';
import { formatDateTime, getDueInfo } from '../../utils/dateUtils';
import type { Priority } from '../../types/task';

const PRIORITY_LABEL: Record<Priority, string> = { high: 'High', medium: 'Medium', low: 'Low' };
const PRIORITY_CLASS: Record<Priority, string> = {
  high: 'text-danger',
  medium: 'text-warning',
  low: 'text-ink-500 dark:text-ink-400',
};

export default function TaskDetail() {
  const { id = '' } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const task = useTaskStore(selectTaskById(id));
  const updateTask = useTaskStore((s) => s.updateTask);
  const deleteTask = useTaskStore((s) => s.deleteTask);
  const toggleTask = useTaskStore((s) => s.toggleTask);
  const toast = useToast();
  const [editing, setEditing] = useState(false);

  if (!task) {
    return (
      <div className="space-y-4 max-w-2xl mx-auto">
        <Link
          to="/"
          className="inline-block text-xs uppercase tracking-widest text-ink-500 dark:text-ink-400 hover:text-ink-900 dark:hover:text-cream-50 transition"
        >
          ← 返回
        </Link>
        <div className="border border-cream-200 dark:border-ink-700 bg-cream-50 dark:bg-ink-800 p-10 text-center text-ink-500 dark:text-ink-400">
          任务不存在或已被删除
        </div>
      </div>
    );
  }

  const due = getDueInfo(task.dueDate, task.completed);

  const handleDelete = () => {
    if (confirm('确定要删除这个任务吗？此操作不可撤销。')) {
      deleteTask(task.id);
      toast.show('任务已删除', 'success');
      navigate('/');
    }
  };

  if (editing) {
    return (
      <div className="space-y-6 max-w-2xl mx-auto">
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="inline-block text-xs uppercase tracking-widest text-ink-500 dark:text-ink-400 hover:text-ink-900 dark:hover:text-cream-50 transition"
          >
            ← 返回
          </button>
          <h1 className="h-serif text-4xl text-ink-900 dark:text-cream-50">编辑任务</h1>
        </div>
        <TaskForm
          initial={task}
          submitLabel="保存修改"
          onSubmit={(input) => {
            updateTask(task.id, input);
            toast.show('修改已保存', 'success');
            setEditing(false);
          }}
          onCancel={() => setEditing(false)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <Link
          to="/"
          className="text-xs uppercase tracking-widest text-ink-500 dark:text-ink-400 hover:text-ink-900 dark:hover:text-cream-50 transition"
        >
          ← 返回
        </Link>
        <button
          type="button"
          onClick={handleDelete}
          className="text-xs uppercase tracking-widest text-danger hover:bg-danger/10 px-3 py-1.5 transition"
        >
          删除任务
        </button>
      </div>

      <article className="border border-cream-200 dark:border-ink-700 bg-cream-50 dark:bg-ink-800 p-8 space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-ink-500 dark:text-ink-400">
            <span className={PRIORITY_CLASS[task.priority]}>{PRIORITY_LABEL[task.priority]}</span>
            <span>·</span>
            <span>{task.category}</span>
          </div>
          <h1
            className={`h-serif text-4xl sm:text-5xl leading-tight ${
              task.completed
                ? 'line-through text-ink-400 dark:text-ink-500'
                : 'text-ink-900 dark:text-cream-50'
            }`}
          >
            {task.title}
          </h1>
        </div>

        {task.description ? (
          <p className="text-ink-700 dark:text-cream-100 whitespace-pre-wrap leading-relaxed">
            {task.description}
          </p>
        ) : (
          <p className="text-ink-400 dark:text-ink-500 italic">暂无描述</p>
        )}

        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-t border-cream-200 dark:border-ink-700 pt-5">
          <Field label="截止时间">
            <span
              className={
                due.tone === 'overdue'
                  ? 'text-danger font-medium'
                  : 'text-ink-700 dark:text-cream-100'
              }
            >
              {due.label || '未设置'}
            </span>
          </Field>
          <Field label="状态">
            <span className={task.completed ? 'text-success' : 'text-ink-700 dark:text-cream-100'}>
              {task.completed ? '已完成' : '待办'}
            </span>
          </Field>
          <Field label="创建时间">
            <span className="text-ink-600 dark:text-ink-300">{formatDateTime(task.createdAt)}</span>
          </Field>
          <Field label="更新时间">
            <span className="text-ink-600 dark:text-ink-300">{formatDateTime(task.updatedAt)}</span>
          </Field>
        </dl>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => {
              toggleTask(task.id);
              toast.show(task.completed ? '已标记为待办' : '已完成');
            }}
            className="border border-cream-300 dark:border-ink-700 px-5 py-2 text-xs uppercase tracking-widest text-ink-700 dark:text-cream-100 hover:bg-cream-100 dark:hover:bg-ink-700 transition"
          >
            {task.completed ? '标记为待办' : '标记为完成'}
          </button>
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="bg-ink-900 dark:bg-cream-50 text-cream-50 dark:text-ink-900 px-6 py-2 text-xs uppercase tracking-widest hover:opacity-90 transition"
          >
            编辑
          </button>
        </div>
      </article>
    </div>
  );
}

interface FieldProps {
  label: string;
  children: ReactNode;
}

function Field({ label, children }: FieldProps) {
  return (
    <div>
      <dt className="text-[10px] uppercase tracking-widest text-ink-500 dark:text-ink-400 mb-1">
        {label}
      </dt>
      <dd>{children}</dd>
    </div>
  );
}
