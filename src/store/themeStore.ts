import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeStore {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
}

const useThemeStore = create<ThemeStore>()(
  persist(
    (set) => ({
      mode: 'system',
      setMode: (mode) => {
        set({ mode });
        applyTheme(mode);
      },
    }),
    { name: 'todo.theme' }
  )
);

export default useThemeStore;

export function resolveTheme(mode: ThemeMode): 'light' | 'dark' {
  if (mode === 'system') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }
  return mode;
}

export function applyTheme(mode: ThemeMode): void {
  const resolved = resolveTheme(mode);
  const root = document.documentElement;
  if (resolved === 'dark') root.classList.add('dark');
  else root.classList.remove('dark');
}

// 初始化：页面加载即读取持久化值并应用，避免闪烁
export function initTheme(): void {
  let mode: ThemeMode = 'system';
  try {
    const raw = localStorage.getItem('todo.theme');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.state?.mode) mode = parsed.state.mode;
    }
  } catch {
    /* ignore */
  }
  applyTheme(mode);

  // 跟随系统变化（仅 system 模式下）
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  mq.addEventListener('change', () => {
    const current = useThemeStore.getState().mode;
    if (current === 'system') applyTheme('system');
  });
}
