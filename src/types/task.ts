export type Priority = 'high' | 'medium' | 'low';
export type TaskStatus = 'completed' | 'pending';

export interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  priority: Priority;
  category: string;
  tags: string[];
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TaskFilters {
  category: string | null;
  priority: Priority | null;
  status: TaskStatus | null;
  tag: string | null;
}
