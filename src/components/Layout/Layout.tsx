import { Link, Outlet } from 'react-router-dom';

export default function Layout() {
  return (
    <div className="min-h-full flex flex-col">
      <header className="bg-primary text-white shadow">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <Link to="/" className="text-xl font-semibold tracking-wide">
            ✓ 待办事项
          </Link>
        </div>
      </header>
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6">
        <Outlet />
      </main>
      <footer className="text-center text-xs text-slate-400 py-4">
        Todo App · LocalStorage 持久化
      </footer>
    </div>
  );
}
