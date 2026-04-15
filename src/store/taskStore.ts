import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Priority, Task, TaskFilters } from '../types/task';
import { STORAGE_KEYS } from '../utils/storageUtils';
import { createTask, touch, type TaskInput } from '../utils/taskUtils';

interface TaskStore {
  // —— state ——
  tasks: Task[];
  filters: TaskFilters;
  searchQuery: string;

  // —— task CRUD ——
  addTask: (input: TaskInput) => Task;
  updateTask: (id: string, updates: Partial<Omit<Task, 'id' | 'createdAt'>>) => void;
  deleteTask: (id: string) => void;
  toggleTask: (id: string) => void;

  // —— batch ops ——
  deleteTasks: (ids: string[]) => void;
  markTasksCompleted: (ids: string[], completed: boolean) => void;
  clearCompleted: () => void;

  // —— filters & search ——
  setFilters: (filters: Partial<TaskFilters>) => void;
  setCategory: (category: string | null) => void;
  setPriority: (priority: Priority | null) => void;
  setStatus: (status: TaskFilters['status']) => void;
  setTag: (tag: string | null) => void;
  resetFilters: () => void;
  setSearchQuery: (query: string) => void;

  // —— bulk import/reset ——
  replaceAll: (tasks: Task[]) => void;
}

const INITIAL_FILTERS: TaskFilters = {
  category: null,
  priority: null,
  status: null,
  tag: null,
};

const useTaskStore = create<TaskStore>()(
  persist(
    (set) => ({
      tasks: [],
      filters: INITIAL_FILTERS,
      searchQuery: '',

      addTask: (input) => {
        const task = createTask(input);
        set((state) => ({ tasks: [task, ...state.tasks] }));
        return task;
      },

      updateTask: (id, updates) =>
        set((state) => ({
          tasks: state.tasks.map((t) => (t.id === id ? touch(t, updates) : t)),
        })),

      deleteTask: (id) =>
        set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) })),

      toggleTask: (id) =>
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === id ? touch(t, { completed: !t.completed }) : t
          ),
        })),

      deleteTasks: (ids) => {
        const idSet = new Set(ids);
        set((state) => ({ tasks: state.tasks.filter((t) => !idSet.has(t.id)) }));
      },

      markTasksCompleted: (ids, completed) => {
        const idSet = new Set(ids);
        set((state) => ({
          tasks: state.tasks.map((t) =>
            idSet.has(t.id) ? touch(t, { completed }) : t
          ),
        }));
      },

      clearCompleted: () =>
        set((state) => ({ tasks: state.tasks.filter((t) => !t.completed) })),

      setFilters: (filters) =>
        set((state) => ({ filters: { ...state.filters, ...filters } })),

      setCategory: (category) =>
        set((state) => ({ filters: { ...state.filters, category } })),

      setPriority: (priority) =>
        set((state) => ({ filters: { ...state.filters, priority } })),

      setStatus: (status) =>
        set((state) => ({ filters: { ...state.filters, status } })),

      setTag: (tag) => set((state) => ({ filters: { ...state.filters, tag } })),

      resetFilters: () => set({ filters: INITIAL_FILTERS, searchQuery: '' }),

      setSearchQuery: (searchQuery) => set({ searchQuery }),

      replaceAll: (tasks) => set({ tasks }),
    }),
    {
      name: STORAGE_KEYS.TASKS,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        tasks: state.tasks,
        filters: state.filters,
      }),
    }
  )
);

export default useTaskStore;

// —— selectors (stable, memo-friendly) ——

export const selectTasks = (s: TaskStore) => s.tasks;
export const selectFilters = (s: TaskStore) => s.filters;
export const selectSearchQuery = (s: TaskStore) => s.searchQuery;

export const selectTaskById = (id: string) => (s: TaskStore) =>
  s.tasks.find((t) => t.id === id);
