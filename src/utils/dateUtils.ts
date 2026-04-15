import { format, formatDistanceToNow, isPast, isToday, isTomorrow, parseISO } from 'date-fns';
import { zhCN } from 'date-fns/locale';

export function formatDate(iso: string): string {
  if (!iso) return '';
  try {
    return format(parseISO(iso), 'yyyy-MM-dd', { locale: zhCN });
  } catch {
    return iso;
  }
}

export function formatDateTime(iso: string): string {
  if (!iso) return '';
  try {
    return format(parseISO(iso), 'yyyy-MM-dd HH:mm', { locale: zhCN });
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

export function getDueInfo(iso: string, completed: boolean): DueInfo {
  if (!iso) return { label: '', tone: 'none' };
  try {
    const d = parseISO(iso);
    if (completed) return { label: formatDate(iso), tone: 'normal' };
    if (isToday(d)) return { label: '今天', tone: 'today' };
    if (isTomorrow(d)) return { label: '明天', tone: 'soon' };
    if (isPast(d)) return { label: `已逾期 · ${formatDate(iso)}`, tone: 'overdue' };
    return { label: formatDate(iso), tone: 'normal' };
  } catch {
    return { label: iso, tone: 'none' };
  }
}
