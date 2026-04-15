import { Link, Outlet } from 'react-router-dom';
import ThemeToggle from '../ThemeToggle/ThemeToggle';

export default function Layout() {
  return (
    <div className="min-h-full flex flex-col">
      <header className="bg-primary dark:bg-primary-dark text-white shadow">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="text-xl font-semibold tracking-wide">
            ✓ 待办事项
          </Link>
          <ThemeToggle />
        </div>
      </header>
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6">
        <Outlet />
      </main>
      <footer className="text-center text-xs text-slate-400 dark:text-slate-500 py-4">
        Todo App · LocalStorage 持久化
      </footer>
    </div>
  );
}
