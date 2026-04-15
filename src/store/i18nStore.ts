import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { MESSAGES, type Locale } from '../i18n/locales';

interface I18nStore {
  locale: Locale;
  setLocale: (locale: Locale) => void;
}

function detectInitialLocale(): Locale {
  if (typeof navigator !== 'undefined') {
    const lang = navigator.language.toLowerCase();
    if (lang.startsWith('zh')) return 'zh';
  }
  return 'en';
}

const useI18nStore = create<I18nStore>()(
  persist(
    (set) => ({
      locale: detectInitialLocale(),
      setLocale: (locale) => {
        set({ locale });
        if (typeof document !== 'undefined') {
          document.documentElement.lang = locale === 'zh' ? 'zh-CN' : 'en';
        }
      },
    }),
    { name: 'todo.locale' }
  )
);

export default useI18nStore;

// 运行时读取 locale 并返回 t 函数
export function useT() {
  const locale = useI18nStore((s) => s.locale);
  return function t(key: string, vars?: Record<string, string | number>): string {
    const msg = MESSAGES[locale][key] ?? key;
    if (!vars) return msg;
    return msg.replace(/\{(\w+)\}/g, (_, k) =>
      vars[k] !== undefined ? String(vars[k]) : `{${k}}`
    );
  };
}

// 非 hook 场景使用（工具函数内部）
export function translate(
  key: string,
  vars?: Record<string, string | number>
): string {
  const locale = useI18nStore.getState().locale;
  const msg = MESSAGES[locale][key] ?? key;
  if (!vars) return msg;
  return msg.replace(/\{(\w+)\}/g, (_, k) =>
    vars[k] !== undefined ? String(vars[k]) : `{${k}}`
  );
}
