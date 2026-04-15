import { Link, Outlet } from 'react-router-dom';
import LanguageToggle from '../LanguageToggle/LanguageToggle';
import ThemeToggle from '../ThemeToggle/ThemeToggle';
import Toaster from '../Toaster/Toaster';
import { useT } from '../../store/i18nStore';

export default function Layout() {
  const t = useT();
  return (
    <div className="min-h-full flex flex-col">
      <header className="bg-ink-900 text-cream-50 border-b border-ink-800">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 sm:py-5 flex items-center justify-between gap-3">
          <Link to="/" className="h-serif text-2xl sm:text-3xl tracking-editorial">
            {t('app.brand')}
          </Link>
          <div className="flex items-center gap-2">
            <LanguageToggle />
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <Outlet />
      </main>
      <footer className="text-center text-xs text-ink-400 dark:text-ink-500 py-6 px-4 tracking-wide">
        {t('app.footer')}
      </footer>
      <Toaster />
    </div>
  );
}
