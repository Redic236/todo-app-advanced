import { Link, useNavigate } from 'react-router-dom';
import TaskForm from '../../components/TaskForm/TaskForm';
import useTaskStore from '../../store/taskStore';
import { useToast } from '../../store/toastStore';
import { useT } from '../../store/i18nStore';

export default function AddTask() {
  const t = useT();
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
          ← {t('detail.back')}
        </Link>
        <h1 className="h-serif text-3xl sm:text-4xl text-ink-900 dark:text-cream-50">
          {t('add.title')}
        </h1>
      </div>
      <TaskForm
        submitLabel={t('form.submitCreate')}
        onSubmit={(input) => {
          addTask(input);
          toast.show(t('add.toastCreated'), 'success');
          navigate('/');
        }}
        onCancel={() => navigate('/')}
      />
    </div>
  );
}
