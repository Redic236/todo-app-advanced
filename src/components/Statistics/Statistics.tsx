import { memo, useMemo } from 'react';
import useTaskStore, { selectTasks } from '../../store/taskStore';
import { calculateStatistics } from '../../utils/statisticsUtils';
import { useT } from '../../store/i18nStore';

function Statistics() {
  const t = useT();
  const tasks = useTaskStore(selectTasks);
  const stats = useMemo(() => calculateStatistics(tasks), [tasks]);

  const size = 72;
  const stroke = 6;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - stats.completionRate / 100);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-cream-200 dark:bg-ink-700 border border-cream-200 dark:border-ink-700 rounded-sm overflow-hidden">
      <Card label={t('stats.total')} value={stats.total} />
      <Card label={t('stats.pending')} value={stats.pending} accent="text-primary" />
      <Card label={t('stats.completed')} value={stats.completed} accent="text-success" />
      <div className="bg-cream-50 dark:bg-ink-800 p-4 sm:p-5 flex items-center gap-3 sm:gap-4">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="shrink-0 -rotate-90 w-12 h-12 sm:w-[72px] sm:h-[72px]"
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            className="stroke-cream-200 dark:stroke-ink-700"
            strokeWidth={stroke}
            fill="none"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            className="stroke-ink-800 dark:stroke-cream-100"
            strokeWidth={stroke}
            strokeLinecap="round"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 500ms ease-out' }}
          />
        </svg>
        <div className="min-w-0">
          <div className="text-[11px] uppercase tracking-widest text-ink-500 dark:text-ink-400">
            {t('stats.completionRate')}
          </div>
          <div className="mt-1 h-serif text-3xl text-ink-900 dark:text-cream-50">
            {stats.completionRate.toFixed(0)}
            <span className="text-base text-ink-500 align-top">%</span>
          </div>
        </div>
      </div>
    </div>
  );
}

interface CardProps {
  label: string;
  value: number;
  accent?: string;
}

const Card = memo(function Card({ label, value, accent = 'text-ink-900 dark:text-cream-50' }: CardProps) {
  return (
    <div className="bg-cream-50 dark:bg-ink-800 p-5">
      <div className="text-[11px] uppercase tracking-widest text-ink-500 dark:text-ink-400">
        {label}
      </div>
      <div className={`mt-1 h-serif text-3xl ${accent}`}>{value}</div>
    </div>
  );
});

export default memo(Statistics);
