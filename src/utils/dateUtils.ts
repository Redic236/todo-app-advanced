import { format, formatDistanceToNow, isPast, isToday, isTomorrow, parseISO } from 'date-fns';
import { zhCN } from 'date-fns/locale';

// 判断是否仅含日期部分（兼容历史数据）
function hasTimePart(iso: string): boolean {
  return /T\d{2}:\d{2}/.test(iso);
}

export function formatDate(iso: string): string {
  if (!iso) return '';
  try {
    const fmt = hasTimePart(iso) ? 'yyyy-MM-dd HH:mm:ss' : 'yyyy-MM-dd';
    return format(parseISO(iso), fmt, { locale: zhCN });
  } catch {
    return iso;
  }
}

export function formatDateTime(iso: string): string {
  if (!iso) return '';
  try {
    return format(parseISO(iso), 'yyyy-MM-dd HH:mm:ss', { locale: zhCN });
  } catch {
    return iso;
  }
}

export function formatRelative(iso: string): string {
  if (!iso) return '';
  try {
    return formatDistanceToNow(parseISO(iso), { addSuffix: true, locale: zhCN });
  } catch {
    return iso;
  }
}

export interface DueInfo {
  label: string;
  tone: 'overdue' | 'today' | 'soon' | 'normal' | 'none';
}

export function getDueInfo(
  iso: string,
  completed: boolean,
  labels?: { today: string; tomorrow: string; overdue: string }
): DueInfo {
  if (!iso) return { label: '', tone: 'none' };
  const L = labels ?? { today: '今天', tomorrow: '明天', overdue: '已逾期' };
  try {
    const d = parseISO(iso);
    const timed = hasTimePart(iso);
    const timeSuffix = timed ? ` ${format(d, 'HH:mm:ss')}` : '';
    if (completed) return { label: formatDate(iso), tone: 'normal' };
    if (isPast(d)) return { label: `${L.overdue} · ${formatDate(iso)}`, tone: 'overdue' };
    if (isToday(d)) return { label: `${L.today}${timeSuffix}`, tone: 'today' };
    if (isTomorrow(d)) return { label: `${L.tomorrow}${timeSuffix}`, tone: 'soon' };
    return { label: formatDate(iso), tone: 'normal' };
  } catch {
    return { label: iso, tone: 'none' };
  }
}
