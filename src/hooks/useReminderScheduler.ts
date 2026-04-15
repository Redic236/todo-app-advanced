import { useEffect } from 'react';
import useTaskStore from '../store/taskStore';
import useReminderStore from '../store/reminderStore';
import useToastStore from '../store/toastStore';
import { translate } from '../store/i18nStore';
import { formatDate } from '../utils/dateUtils';

const CHECK_INTERVAL_MS = 30_000;

// 在应用挂载时启动的提醒调度器:
// - 每 30s 扫描一次任务列表
// - 对未完成 + 有 dueDate + 未提醒过 (或更新时间已变) 的任务
//   当 now + leadMinutes >= dueDate 时弹出通知
export function useReminderScheduler() {
  useEffect(() => {
    const tick = () => {
      const { enabled, leadMinutes, permission, notified, markNotified } =
        useReminderStore.getState();
      if (!enabled) return;

      const tasks = useTaskStore.getState().tasks;
      const now = Date.now();

      for (const task of tasks) {
        if (task.completed || !task.dueDate) continue;

        const due = Date.parse(task.dueDate);
        if (Number.isNaN(due)) continue;

        // 已过期太久 (>24h) 不再反复骚扰
        if (now - due > 24 * 60 * 60 * 1000) continue;

        const triggerAt = due - leadMinutes * 60 * 1000;
        if (now < triggerAt) continue;

        const last = notified[task.id];
        if (last === task.updatedAt) continue; // 已提醒且任务未改动

        markNotified(task.id, task.updatedAt);

        const titleLabel =
          now >= due
            ? translate('reminder.overdueTitle')
            : translate('reminder.upcomingTitle');
        const bodyLabel =
          now >= due
            ? translate('reminder.overdueBody', { title: task.title })
            : translate('reminder.upcomingBody', {
                title: task.title,
                when: formatDate(task.dueDate),
              });

        // Web Notification
        if (permission === 'granted' && typeof Notification !== 'undefined') {
          try {
            const n = new Notification(titleLabel, {
              body: bodyLabel,
              tag: `task-${task.id}`,
              requireInteraction: false,
            });
            n.onclick = () => {
              window.focus();
              window.location.hash = `/tasks/${task.id}`;
              n.close();
            };
          } catch (err) {
            console.warn('Notification failed', err);
          }
        }

        // 内应用 toast 同步提示 (权限被拒也能看到)
        useToastStore.getState().show(`${titleLabel}: ${task.title}`, 'info');
      }
    };

    tick();
    const id = setInterval(tick, CHECK_INTERVAL_MS);
    return () => clearInterval(id);
  }, []);
}
