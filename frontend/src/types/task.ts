export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskStatus = 'pending' | 'in_progress' | 'completed';
export type TaskVisualState = 'pending' | 'in_progress' | 'completed' | 'overdue';

export type NavSection =
  | 'dashboard'
  | 'tasks'
  | 'today'
  | 'upcoming'
  | 'completed'
  | 'settings';

export type AuthScreen = 'none' | 'login' | 'register';

export type DueDateFilter = 'all' | 'overdue' | 'today' | 'upcoming' | 'no_date';
export type StatusFilter = 'all' | TaskStatus | 'overdue';
export type PriorityFilter = 'all' | TaskPriority;
export type TaskSortKey = 'createdAt' | 'dueDate' | 'priority';
export type SortOrder = 'asc' | 'desc';
export type TaskViewMode = 'list' | 'grid';

export interface Task {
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

export interface TaskFormInput {
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
  project: string;
  tags: string[];
}

export interface TaskFilterState {
  search: string;
  status: StatusFilter;
  priority: PriorityFilter;
  dueDate: DueDateFilter;
  project: string;
}

export interface UserProfile {
  name: string;
  email: string;
  role: string;
  avatarUrl: string;
}

export interface UserSettings {
  defaultPriority: TaskPriority;
  theme: 'light' | 'dark';
  density: 'comfortable' | 'compact';
  defaultView: TaskViewMode;
  showCompletedInDashboard: boolean;
  emailDigest: boolean;
  dueReminders: boolean;
}

export interface DashboardStats {
  total: number;
  completed: number;
  pending: number;
  inProgress: number;
  overdue: number;
  completionRate: number;
  dueTodayTotal: number;
  dueTodayCompleted: number;
  todayCompletionRate: number;
  upcomingCount: number;
}

export interface UpcomingGroup {
  date: string;
  label: string;
  deadlineHint: string;
  tasks: Task[];
}

export const PROJECTS = [
  'Product',
  'Engineering',
  'Design',
  'Marketing',
  'Operations',
  'Personal',
] as const;

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

export const STATUS_LABELS: Record<TaskVisualState, string> = {
  pending: 'Pending',
  in_progress: 'In Progress',
  completed: 'Completed',
  overdue: 'Overdue',
};
