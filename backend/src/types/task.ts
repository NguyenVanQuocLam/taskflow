export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskStatus = 'pending' | 'in_progress' | 'completed';

export interface TaskRecord {
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string; // YYYY-MM-DD or ''
  project: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
}

export interface CategoryRecord {
  id: string;
  name: string;
  color: string;
  createdAt: string;
}

export interface UserProfileRecord {
  name: string;
  email: string;
  role: string;
  avatarUrl: string;
}

export interface UserSettingsRecord {
  defaultPriority: TaskPriority;
  theme: 'light' | 'dark';
  density: 'comfortable' | 'compact';
  defaultView: 'list' | 'grid';
  showCompletedInDashboard: boolean;
  emailDigest: boolean;
  dueReminders: boolean;
}

export interface TaskStats {
  total: number;
  completed: number;
  pending: number;
  inProgress: number;
  overdue: number;
  completionRate: number;
}

export interface TaskQueryFilters {
  search?: string;
  status?: string;
  priority?: string;
  project?: string;
  dueDate?: string;
}
