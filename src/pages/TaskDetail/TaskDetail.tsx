import { useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import TaskForm from '../../components/TaskForm/TaskForm';
import useTaskStore, { selectTaskById } from '../../store/taskStore';
import { formatDateTime, getDueInfo } from '../../utils/dateUtils';
import type { Priority } from '../../types/task';

const PRIORITY_LABEL: Record<Priority, string> = { high: '高', medium: '中', low: '低' };
const PRIORITY_CLASS: Record<Priority, string> = {
  high: 'bg-danger/10 text-danger',
  medium: 'bg-warning/10 text-warning',
  low: 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300',
};

export default function TaskDetail() {
  const { id = '' } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const task = useTaskStore(selectTaskById(id));
  const updateTask = useTaskStore((s) => s.updateTask);
  const deleteTask = useTaskStore((s) => s.deleteTask);
  const toggleTask = useTaskStore((s) => s.toggleTask);
  const [editing, setEditing] = useState(false);

  if (!task) {
    return (
      <div className="space-y-4 max-w-2xl mx-auto">
        <Link to="/" className="text-primary hover:underline text-sm">
          ← 返回
        </Link>
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 p-10 text-center text-slate-500 dark:text-slate-400">
          任务不存在或已被删除
        </div>
      </div>
    );
  }

  const due = getDueInfo(task.dueDate, task.completed);

  const handleDelete = () => {
    if (confirm('确定要删除这个任务吗？此操作不可撤销。')) {
      deleteTask(task.id);
      navigate('/');
    }
  };

  if (editing) {
    return (
      <div className="space-y-4 max-w-2xl mx-auto">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setEditing(false)}
            className="text-primary hover:underline text-sm"
          >
            ← 返回
          </button>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
            编辑任务
          </h1>
        </div>
        <TaskForm
          initial={task}
          submitLabel="保存修改"
          onSubmit={(input) => {
            updateTask(task.id, input);
            setEditing(false);
          }}
          onCancel={() => setEditing(false)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <Link to="/" className="text-primary hover:underline text-sm">
          ← 返回
        </Link>
        <button
          type="button"
          onClick={handleDelete}
          className="text-sm text-danger hover:bg-danger/10 px-3 py-1.5 rounded-lg transition"
        >
          删除任务
        </button>
      </div>

      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-6 space-y-5 shadow-sm">
        <div className="flex items-start gap-3">
          <span
            className={`mt-1.5 inline-block w-2.5 h-2.5 rounded-full ${
              task.priority === 'high'
                ? 'bg-danger'
                : task.priority === 'medium'
                ? 'bg-warning'
                : 'bg-slate-400'
            }`}
          />
          <h1
            className={`text-2xl font-bold flex-1 ${
              task.completed
                ? 'line-through text-slate-400 dark:text-slate-500'
                : 'text-slate-800 dark:text-slate-100'
            }`}
          >
            {task.title}
          </h1>
        </div>

        {task.description ? (
          <p className="text-slate-600 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
            {task.description}
          </p>
        ) : (
          <p className="text-slate-400 dark:text-slate-500 italic text-sm">暂无描述</p>
        )}

        <dl className="grid grid-cols-2 gap-4 text-sm border-t border-slate-100 dark:border-slate-700 pt-4">
          <Field label="分类">
            <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200">
              {task.category}
            </span>
          </Field>
          <Field label="优先级">
            <span
              className={`px-2 py-0.5 rounded-full text-xs ${PRIORITY_CLASS[task.priority]}`}
            >
              {PRIORITY_LABEL[task.priority]}
            </span>
          </Field>
          <Field label="截止时间">
            <span
              className={
                due.tone === 'overdue'
                  ? 'text-danger font-medium'
                  : due.tone === 'today'
                  ? 'text-primary font-medium'
                  : 'text-slate-700 dark:text-slate-200'
              }
            >
              {due.label || '未设置'}
            </span>
          </Field>
          <Field label="状态">
            <span
              className={
                task.completed ? 'text-success' : 'text-slate-700 dark:text-slate-200'
              }
            >
              {task.completed ? '已完成' : '待办'}
            </span>
          </Field>
          <Field label="创建时间">
            <span className="text-slate-600 dark:text-slate-300">
              {formatDateTime(task.createdAt)}
            </span>
          </Field>
          <Field label="更新时间">
            <span className="text-slate-600 dark:text-slate-300">
              {formatDateTime(task.updatedAt)}
            </span>
          </Field>
        </dl>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => toggleTask(task.id)}
            className="rounded-lg border border-slate-300 dark:border-slate-600 px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
          >
            {task.completed ? '标记为待办' : '标记为完成'}
          </button>
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="rounded-lg bg-primary hover:bg-primary-dark text-white px-5 py-2 text-sm font-medium transition active:scale-95"
          >
            编辑
          </button>
        </div>
      </div>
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
      <dt className="text-xs text-slate-500 dark:text-slate-400 mb-1">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
