import { Link } from 'react-router-dom';
import useTaskStore from '../../store/taskStore';
import { useVisibleTasks } from '../../hooks/useVisibleTasks';
import TaskItem from '../TaskItem/TaskItem';

export default function TaskList() {
  const totalTasks = useTaskStore((s) => s.tasks.length);
  const visible = useVisibleTasks();

  if (totalTasks === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 p-10 text-center">
        <div className="text-4xl mb-3">📝</div>
        <p className="text-slate-500 dark:text-slate-400 mb-4">
          还没有任何任务，现在就创建第一条吧
        </p>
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
      <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 p-10 text-center text-slate-500 dark:text-slate-400">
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
