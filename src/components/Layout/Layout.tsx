import { Link, Outlet } from 'react-router-dom';
import ThemeToggle from '../ThemeToggle/ThemeToggle';
import Toaster from '../Toaster/Toaster';

export default function Layout() {
  return (
    <div className="min-h-full flex flex-col">
      <header className="bg-ink-900 text-cream-50 border-b border-ink-800">
        <div className="max-w-5xl mx-auto px-6 py-5 flex items-center justify-between">
          <Link to="/" className="h-serif text-2xl sm:text-3xl tracking-editorial">
            Tasks.
          </Link>
          <ThemeToggle />
        </div>
      </header>
      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-8">
        <Outlet />
      </main>
      <footer className="text-center text-xs text-ink-400 dark:text-ink-500 py-6 tracking-wide">
        A quiet place for what matters today.
      </footer>
      <Toaster />
    </div>
  );
}
