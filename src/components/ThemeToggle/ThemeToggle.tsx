import useThemeStore, { type ThemeMode } from '../../store/themeStore';

const MODES: { value: ThemeMode; label: string; icon: string }[] = [
  { value: 'light', label: '浅色', icon: '☀' },
  { value: 'dark', label: '深色', icon: '☾' },
  { value: 'system', label: '跟随系统', icon: '⌂' },
];

export default function ThemeToggle() {
  const mode = useThemeStore((s) => s.mode);
  const setMode = useThemeStore((s) => s.setMode);

  const cycle = () => {
    const idx = MODES.findIndex((m) => m.value === mode);
    const next = MODES[(idx + 1) % MODES.length];
    setMode(next.value);
  };

  const current = MODES.find((m) => m.value === mode) ?? MODES[0];

  return (
    <button
      type="button"
      onClick={cycle}
      title={`主题：${current.label}（点击切换）`}
      aria-label={`主题：${current.label}`}
      className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 hover:bg-white/25 active:bg-white/30 transition text-white px-3 py-1.5 text-sm"
    >
      <span className="text-base leading-none" aria-hidden>
        {current.icon}
      </span>
      <span className="hidden sm:inline">{current.label}</span>
    </button>
  );
}
