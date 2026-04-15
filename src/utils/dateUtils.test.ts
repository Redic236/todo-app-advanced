import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { formatDate, formatDateTime, getDueInfo } from './dateUtils';

const LABELS = { today: '今天', tomorrow: '明天', overdue: '已逾期' };

describe('formatDate', () => {
  it('仅日期输入返回 yyyy-MM-dd', () => {
    expect(formatDate('2026-04-15')).toBe('2026-04-15');
  });

  it('含时间部分时返回到秒', () => {
    expect(formatDate('2026-04-15T08:30:45')).toBe('2026-04-15 08:30:45');
  });

  it('空字符串返回空字符串', () => {
    expect(formatDate('')).toBe('');
  });
});

describe('formatDateTime', () => {
  it('返回完整的日期时间', () => {
    expect(formatDateTime('2026-04-15T08:30:45')).toBe('2026-04-15 08:30:45');
  });
});

describe('getDueInfo', () => {
  beforeAll(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-04-15T12:00:00'));
  });
  afterAll(() => {
    vi.useRealTimers();
  });

  it('空字符串返回 none', () => {
    expect(getDueInfo('', false, LABELS).tone).toBe('none');
  });

  it('已完成任务返回 normal', () => {
    expect(getDueInfo('2026-04-15T15:00:00', true, LABELS).tone).toBe('normal');
  });

  it('已过期任务返回 overdue (优先级高于 isToday)', () => {
    const info = getDueInfo('2026-04-15T08:00:00', false, LABELS);
    expect(info.tone).toBe('overdue');
    expect(info.label).toContain('已逾期');
  });

  it('今天未过返回 today + 时间后缀', () => {
    const info = getDueInfo('2026-04-15T18:00:00', false, LABELS);
    expect(info.tone).toBe('today');
    expect(info.label).toBe('今天 18:00:00');
  });

  it('明天返回 soon', () => {
    const info = getDueInfo('2026-04-16T10:00:00', false, LABELS);
    expect(info.tone).toBe('soon');
    expect(info.label).toContain('明天');
  });

  it('更远的将来返回 normal + 完整日期', () => {
    const info = getDueInfo('2026-05-01T10:00:00', false, LABELS);
    expect(info.tone).toBe('normal');
    expect(info.label).toContain('2026-05-01');
  });
});
