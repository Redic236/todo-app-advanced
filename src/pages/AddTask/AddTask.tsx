import { Link, useNavigate } from 'react-router-dom';
import TaskForm from '../../components/TaskForm/TaskForm';
import useTaskStore from '../../store/taskStore';
import { useToast } from '../../store/toastStore';

export default function AddTask() {
  const navigate = useNavigate();
  const addTask = useTaskStore((s) => s.addTask);
  const toast = useToast();

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="space-y-2">
        <Link
          to="/"
          className="inline-block text-xs uppercase tracking-widest text-ink-500 dark:text-ink-400 hover:text-ink-900 dark:hover:text-cream-50 transition"
        >
          ← 返回
        </Link>
        <h1 className="h-serif text-4xl text-ink-900 dark:text-cream-50">新建任务</h1>
      </div>
      <TaskForm
        submitLabel="创建任务"
        onSubmit={(input) => {
          addTask(input);
          toast.show('任务已创建', 'success');
          navigate('/');
        }}
        onCancel={() => navigate('/')}
      />
    </div>
  );
}
