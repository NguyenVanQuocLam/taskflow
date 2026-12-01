import type {
  DashboardStats,
  SortOrder,
  Task,
  TaskFilterState,
  TaskFormInput,
  TaskPriority,
  TaskSortKey,
  TaskVisualState,
  UpcomingGroup,
} from '../types/task';

const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

export function getLocalTodayISO(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysISO(baseISO: string, days: number): string {
  const [y, m, d] = baseISO.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + days);
  return getLocalTodayISO(dt);
}

export function diffDaysISO(fromISO: string, toISO: string): number {
  const [fy, fm, fd] = fromISO.split('-').map(Number);
  const [ty, tm, td] = toISO.split('-').map(Number);
  const fromDate = new Date(fy, (fm || 1) - 1, fd || 1);
  const toDate = new Date(ty, (tm || 1) - 1, td || 1);
  return Math.round((toDate.getTime() - fromDate.getTime()) / 86_400_000);
}

export function isTaskOverdue(task: Task, todayISO: string): boolean {
  return task.status !== 'completed' && Boolean(task.dueDate) && task.dueDate < todayISO;
}

export function isTaskDueToday(task: Task, todayISO: string): boolean {
  return Boolean(task.dueDate) && task.dueDate === todayISO;
}

export function isTaskCompletedToday(task: Task, todayISO: string): boolean {
  if (task.status !== 'completed') return false;
  if (task.completedAt && task.completedAt.slice(0, 10) === todayISO) {
    return true;
  }
  return task.dueDate === todayISO;
}

export function isTaskUpcoming(task: Task, todayISO: string): boolean {
  return task.status !== 'completed' && Boolean(task.dueDate) && task.dueDate > todayISO;
}

export function getTaskVisualState(task: Task, todayISO: string): TaskVisualState {
  if (task.status === 'completed') return 'completed';
  if (isTaskOverdue(task, todayISO)) return 'overdue';
  return task.status;
}

export function computeDashboardStats(tasks: Task[], todayISO: string): DashboardStats {
  let completed = 0;
  let pending = 0;
  let inProgress = 0;
  let overdue = 0;
  let dueTodayTotal = 0;
  let dueTodayCompleted = 0;
  let upcomingCount = 0;

  for (const task of tasks) {
    if (task.status === 'completed') {
      completed += 1;
    } else {
      pending += 1;
      if (task.status === 'in_progress') {
        inProgress += 1;
      }
      if (isTaskOverdue(task, todayISO)) {
        overdue += 1;
      }
      if (isTaskUpcoming(task, todayISO)) {
        upcomingCount += 1;
      }
    }

    if (isTaskDueToday(task, todayISO)) {
      dueTodayTotal += 1;
      if (task.status === 'completed') {
        dueTodayCompleted += 1;
      }
    }
  }

  const total = tasks.length;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
  const todayCompletionRate =
    dueTodayTotal > 0 ? Math.round((dueTodayCompleted / dueTodayTotal) * 100) : 0;

  return {
    total,
    completed,
    pending,
    inProgress,
    overdue,
    completionRate,
    dueTodayTotal,
    dueTodayCompleted,
    todayCompletionRate,
    upcomingCount,
  };
}

export function filterTasks(
  tasks: Task[],
  filters: TaskFilterState,
  todayISO: string
): Task[] {
  const query = filters.search.trim().toLowerCase();

  return tasks.filter((task) => {
    if (query) {
      const matchesTitle = task.title.toLowerCase().includes(query);
      const matchesDesc = task.description.toLowerCase().includes(query);
      const matchesProject = task.project.toLowerCase().includes(query);
      const matchesTags = task.tags.some((t) => t.toLowerCase().includes(query));
      if (!matchesTitle && !matchesDesc && !matchesProject && !matchesTags) {
        return false;
      }
    }

    if (filters.status !== 'all') {
      if (filters.status === 'overdue') {
        if (!isTaskOverdue(task, todayISO)) return false;
      } else if (task.status !== filters.status) {
        return false;
      }
    }

    if (filters.priority !== 'all' && task.priority !== filters.priority) {
      return false;
    }

    if (filters.project !== 'all' && task.project !== filters.project) {
      return false;
    }

    if (filters.dueDate !== 'all') {
      if (filters.dueDate === 'overdue' && !isTaskOverdue(task, todayISO)) return false;
      if (filters.dueDate === 'today' && !isTaskDueToday(task, todayISO)) return false;
      if (filters.dueDate === 'upcoming' && !isTaskUpcoming(task, todayISO)) return false;
      if (filters.dueDate === 'no_date' && Boolean(task.dueDate)) return false;
    }

    return true;
  });
}

export function sortTasks(
  tasks: Task[],
  sortBy: TaskSortKey,
  sortOrder: SortOrder
): Task[] {
  const dir = sortOrder === 'asc' ? 1 : -1;

  return [...tasks].sort((a, b) => {
    if (sortBy === 'priority') {
      const diff = (PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority]) * dir;
      if (diff !== 0) return diff;
    } else if (sortBy === 'dueDate') {
      if (!a.dueDate && !b.dueDate) return 0;
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      const diff = a.dueDate.localeCompare(b.dueDate) * dir;
      if (diff !== 0) return diff;
    } else {
      const diff = a.createdAt.localeCompare(b.createdAt) * dir;
      if (diff !== 0) return diff;
    }
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export function formatShortDate(dateISO: string, todayISO: string): string {
  if (!dateISO) return 'No due date';
  const diff = diffDaysISO(todayISO, dateISO);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff === -1) return 'Yesterday';

  const [y, m, d] = dateISO.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return dt.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatLongDateHeading(dateISO: string, todayISO: string): {
  label: string;
  deadlineHint: string;
} {
  const diff = diffDaysISO(todayISO, dateISO);
  const [y, m, d] = dateISO.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  const formatted = dt.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  if (diff === 1) {
    return { label: `Tomorrow · ${formatted}`, deadlineHint: 'In 1 day' };
  }
  if (diff > 1 && diff <= 7) {
    return { label: formatted, deadlineHint: `In ${diff} days` };
  }
  return { label: formatted, deadlineHint: `In ${diff} days` };
}

export function groupUpcomingByDate(tasks: Task[], todayISO: string): UpcomingGroup[] {
  const upcoming = tasks
    .filter((t) => isTaskUpcoming(t, todayISO))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const map = new Map<string, Task[]>();
  for (const task of upcoming) {
    const existing = map.get(task.dueDate);
    if (existing) {
      existing.push(task);
    } else {
      map.set(task.dueDate, [task]);
    }
  }

  return Array.from(map.entries()).map(([date, groupedTasks]) => {
    const { label, deadlineHint } = formatLongDateHeading(date, todayISO);
    return {
      date,
      label,
      deadlineHint,
      tasks: groupedTasks,
    };
  });
}

export function validateTaskForm(input: TaskFormInput): Record<string, string> {
  const errors: Record<string, string> = {};
  const trimmedTitle = input.title.trim();

  if (!trimmedTitle) {
    errors.title = 'Task title is required.';
  } else if (trimmedTitle.length < 2) {
    errors.title = 'Task title must be at least 2 characters.';
  } else if (trimmedTitle.length > 120) {
    errors.title = 'Task title must be 120 characters or fewer.';
  }

  if (input.description.length > 1000) {
    errors.description = 'Description must be 1,000 characters or fewer.';
  }

  if (input.dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(input.dueDate)) {
    errors.dueDate = 'Please enter a valid due date.';
  }

  if (!input.project.trim()) {
    errors.project = 'Please choose a project or category.';
  }

  return errors;
}

export function parseTagsInput(raw: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const part of raw.split(',')) {
    const clean = part.trim().replace(/^#+/, '').toLowerCase();
    if (clean && !seen.has(clean) && result.length < 6) {
      seen.add(clean);
      result.push(clean);
    }
  }
  return result;
}
