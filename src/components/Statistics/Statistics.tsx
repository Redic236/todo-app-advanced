import { useMemo } from 'react';
import useTaskStore, { selectTasks } from '../../store/taskStore';
import { calculateStatistics } from '../../utils/statisticsUtils';

export default function Statistics() {
  const tasks = useTaskStore(selectTasks);
  const stats = useMemo(() => calculateStatistics(tasks), [tasks]);

  const size = 72;
  const stroke = 8;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - stats.completionRate / 100);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      <Card label="总任务" value={stats.total} tone="text-slate-800 dark:text-slate-100" />
      <Card label="待办" value={stats.pending} tone="text-primary" />
      <Card label="已完成" value={stats.completed} tone="text-success" />
      <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 flex items-center gap-3">
        <svg width={size} height={size} className="shrink-0 -rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            className="stroke-slate-200 dark:stroke-slate-700"
            strokeWidth={stroke}
            fill="none"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#2ecc71"
            strokeWidth={stroke}
            strokeLinecap="round"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-[stroke-dashoffset] duration-500"
          />
        </svg>
        <div className="min-w-0">
          <div className="text-xs text-slate-500 dark:text-slate-400">完成率</div>
          <div className="text-xl font-semibold text-slate-800 dark:text-slate-100">
            {stats.completionRate.toFixed(0)}%
          </div>
        </div>
      </div>
    </div>
  );
}

interface CardProps {
  label: string;
  value: number;
  tone: string;
}

function Card({ label, value, tone }: CardProps) {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4">
      <div className="text-xs text-slate-500 dark:text-slate-400">{label}</div>
      <div className={`mt-1 text-2xl font-semibold ${tone}`}>{value}</div>
    </div>
  );
}
