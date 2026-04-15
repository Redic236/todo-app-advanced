import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Permission = 'default' | 'granted' | 'denied' | 'unsupported';

interface ReminderStore {
  enabled: boolean;
  leadMinutes: number;
  permission: Permission;
  // 已触发过的 task.id -> 最后提醒的 updatedAt 时间戳 (避免重复)
  notified: Record<string, string>;
  setEnabled: (v: boolean) => void;
  setLeadMinutes: (n: number) => void;
  setPermission: (p: Permission) => void;
  markNotified: (taskId: string, updatedAt: string) => void;
  reset: () => void;
}

const useReminderStore = create<ReminderStore>()(
  persist(
    (set) => ({
      enabled: false,
      leadMinutes: 30,
      permission: 'default',
      notified: {},
      setEnabled: (v) => set({ enabled: v }),
      setLeadMinutes: (n) => set({ leadMinutes: Math.max(0, Math.floor(n)) }),
      setPermission: (p) => set({ permission: p }),
      markNotified: (taskId, updatedAt) =>
        set((s) => ({ notified: { ...s.notified, [taskId]: updatedAt } })),
      reset: () => set({ notified: {} }),
    }),
    {
      name: 'todo.reminder',
      partialize: (s) => ({
        enabled: s.enabled,
        leadMinutes: s.leadMinutes,
        notified: s.notified,
      }),
    }
  )
);

export default useReminderStore;

export function detectPermission(): Permission {
  if (typeof window === 'undefined' || !('Notification' in window))
    return 'unsupported';
  return Notification.permission as Permission;
}

export async function requestPermission(): Promise<Permission> {
  if (typeof window === 'undefined' || !('Notification' in window))
    return 'unsupported';
  const result = await Notification.requestPermission();
  useReminderStore.getState().setPermission(result as Permission);
  return result as Permission;
}
