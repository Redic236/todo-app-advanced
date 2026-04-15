import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import useTaskStore, {
  selectFilters,
  selectSearchQuery,
  selectTasks,
} from '../../store/taskStore';
import { filterTasks } from '../../utils/filterUtils';
import { PRIORITY_ORDER } from '../../utils/taskUtils';
import TaskItem from '../TaskItem/TaskItem';

export default function TaskList() {
  const tasks = useTaskStore(selectTasks);
  const filters = useTaskStore(selectFilters);
  const searchQuery = useTaskStore(selectSearchQuery);

  const visible = useMemo(() => {
    const filtered = filterTasks(tasks, filters, searchQuery);
    return [...filtered].sort((a, b) => {
      // 未完成优先 → 优先级 → 截止日期 → 创建时间
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      const p = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
      if (p !== 0) return p;
      if (a.dueDate && b.dueDate && a.dueDate !== b.dueDate) {
        return a.dueDate < b.dueDate ? -1 : 1;
      }
      if (a.dueDate && !b.dueDate) return -1;
      if (!a.dueDate && b.dueDate) return 1;
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [tasks, filters, searchQuery]);

  if (tasks.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
        <div className="text-4xl mb-3">📝</div>
        <p className="text-slate-500 mb-4">还没有任何任务，现在就创建第一条吧</p>
        <Link
          to="/tasks/new"
          className="inline-block bg-primary hover:bg-primary-dark text-white rounded-lg px-4 py-2 text-sm transition"
        >
          + 新建任务
        </Link>
      </div>
    );
  }

  if (visible.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
        没有匹配当前筛选条件的任务
      </div>
    );
  }

  return (
    <ul className="space-y-2">
      {visible.map((task) => (
        <TaskItem key={task.id} task={task} />
      ))}
    </ul>
  );
}
