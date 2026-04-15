import { Link, useNavigate } from 'react-router-dom';
import TaskForm from '../../components/TaskForm/TaskForm';
import useTaskStore from '../../store/taskStore';

export default function AddTask() {
  const navigate = useNavigate();
  const addTask = useTaskStore((s) => s.addTask);

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      <div className="flex items-center gap-3">
        <Link to="/" className="text-primary hover:underline text-sm">
          ← 返回
        </Link>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">新建任务</h1>
      </div>
      <TaskForm
        submitLabel="创建任务"
        onSubmit={(input) => {
          addTask(input);
          navigate('/');
        }}
        onCancel={() => navigate('/')}
      />
    </div>
  );
}
