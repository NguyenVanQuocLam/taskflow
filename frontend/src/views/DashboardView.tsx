import React from 'react';
import {
  AlertCircle,
  ArrowRight,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Clock,
  Layers,
  Plus,
} from 'lucide-react';
import type { NavSection, Task, TaskStatus, UserSettings } from '../types/task';
import {
  computeDashboardStats,
  formatShortDate,
  isTaskDueToday,
  isTaskOverdue,
  isTaskUpcoming,
} from '../utils/taskLogic';
import { TaskItem } from '../components/TaskItem';

interface DashboardViewProps {
  tasks: Task[];
  todayISO: string;
  settings: UserSettings;
  busyTaskIds: Set<string>;
  onToggleComplete: (task: Task) => void;
  onChangeStatus: (task: Task, status: TaskStatus) => void;
  onEditTask: (task: Task) => void;
  onRequestDelete: (task: Task) => void;
  onAddTask: () => void;
  onNavigate: (section: NavSection) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  tasks,
  todayISO,
  settings,
  busyTaskIds,
  onToggleComplete,
  onChangeStatus,
  onEditTask,
  onRequestDelete,
  onAddTask,
  onNavigate,
}) => {
  const stats = computeDashboardStats(tasks, todayISO);

  const dueTodayTasks = tasks.filter(
    (t) => t.status !== 'completed' && isTaskDueToday(t, todayISO)
  );
  const overdueTasks = tasks.filter((t) => isTaskOverdue(t, todayISO));
  const upcomingTasks = tasks
    .filter((t) => isTaskUpcoming(t, todayISO))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 4);

  const recentTasks = [...tasks]
    .filter((t) => (settings.showCompletedInDashboard ? true : t.status !== 'completed'))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 6);

  const summaryCards = [
    {
      label: 'Total Tasks',
      value: stats.total,
      description: `${stats.inProgress} currently in progress`,
      icon: Layers,
      iconBg: 'bg-[#6366F1]/10 text-[#4F46E5] dark:bg-[#6366F1]/20 dark:text-indigo-300',
      barColor: 'bg-[#6366F1]',
      barWidth: stats.total > 0 ? 100 : 0,
    },
    {
      label: 'Completed Tasks',
      value: stats.completed,
      description: `${stats.completionRate}% overall completion`,
      icon: CheckCircle2,
      iconBg: 'bg-[#22C55E]/10 text-[#16A34A] dark:bg-[#22C55E]/20 dark:text-emerald-400',
      barColor: 'bg-[#22C55E]',
      barWidth: stats.completionRate,
    },
    {
      label: 'Pending Tasks',
      value: stats.pending,
      description: `${stats.dueTodayTotal - stats.dueTodayCompleted} due today`,
      icon: Clock,
      iconBg: 'bg-[#F59E0B]/10 text-[#D97706] dark:bg-[#F59E0B]/20 dark:text-amber-400',
      barColor: 'bg-[#F59E0B]',
      barWidth: stats.total > 0 ? Math.round((stats.pending / stats.total) * 100) : 0,
    },
    {
      label: 'Overdue Tasks',
      value: stats.overdue,
      description: stats.overdue > 0 ? 'Requires immediate attention' : 'All deadlines on track',
      icon: AlertCircle,
      iconBg: 'bg-[#EF4444]/10 text-[#DC2626] dark:bg-[#EF4444]/20 dark:text-red-400',
      barColor: 'bg-[#EF4444]',
      barWidth: stats.total > 0 ? Math.round((stats.overdue / stats.total) * 100) : 0,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Summary Cards */}
      <section aria-label="Task summary metrics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {summaryCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-[#64748B] dark:text-slate-400">
                    {card.label}
                  </span>
                  <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${card.iconBg}`}>
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                </div>

                <div className="mt-3">
                  <div className="font-display text-3xl font-semibold tracking-tight tabular-nums text-[#1E293B] dark:text-slate-100">
                    {card.value}
                  </div>
                  <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
                    {card.description}
                  </p>
                </div>

                <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-[#F1F5F9] dark:bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${card.barColor}`}
                    style={{ width: `${card.barWidth}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Task Overview */}
      <section aria-label="Task overview" className="space-y-4">
        <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-[#1E293B] dark:text-slate-100">
                Task Overview
              </h2>
              <p className="mt-0.5 text-sm text-[#64748B] dark:text-slate-400">
                Today's productivity: {stats.dueTodayCompleted} of {stats.dueTodayTotal} scheduled
                tasks completed ({stats.todayCompletionRate}%)
              </p>
            </div>
            <div className="text-left sm:text-right">
              <span className="font-display text-xl font-semibold tabular-nums text-[#1E293B] dark:text-slate-100">
                {stats.completionRate}%
              </span>
              <span className="ml-1.5 text-xs text-[#64748B] dark:text-slate-400">
                workspace progress
              </span>
            </div>
          </div>

          <div
            className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#F1F5F9] dark:bg-slate-800"
            role="progressbar"
            aria-valuenow={stats.completionRate}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Overall task completion progress"
          >
            <div
              className="h-full rounded-full bg-[#6366F1] transition-all duration-300"
              style={{ width: `${stats.completionRate}%` }}
            />
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 border-t border-[#E2E8F0] pt-6 lg:grid-cols-2 dark:border-slate-800">
            {/* Due Today */}
            <div className="flex flex-col">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-[#6366F1]" aria-hidden="true" />
                  <h3 className="text-sm font-semibold text-[#1E293B] dark:text-slate-100">
                    Due Today
                  </h3>
                  <span className="text-xs tabular-nums text-[#64748B] dark:text-slate-400">
                    ({dueTodayTasks.length})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('today')}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#6366F1] hover:text-[#4F46E5]"
                >
                  <span>Open Today</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              {dueTodayTasks.length === 0 ? (
                <div className="mt-3 rounded-lg bg-[#F8FAFC] px-4 py-5 text-sm text-[#64748B] dark:bg-slate-950/60 dark:text-slate-400">
                  {overdueTasks.length > 0
                    ? `No remaining tasks due today, though ${overdueTasks.length} overdue item${overdueTasks.length > 1 ? 's' : ''} need attention.`
                    : 'All tasks scheduled for today are complete.'}
                </div>
              ) : (
                <ul className="mt-3 divide-y divide-[#E2E8F0] dark:divide-slate-800">
                  {dueTodayTasks.map((task) => (
                    <li key={task.id} className="flex items-center justify-between gap-3 py-2.5">
                      <div className="min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => onEditTask(task)}
                          className="truncate text-left text-sm font-medium text-[#1E293B] hover:text-[#6366F1] dark:text-slate-200"
                        >
                          {task.title}
                        </button>
                        <div className="mt-0.5 text-xs text-[#64748B] dark:text-slate-400">
                          {task.project} · {task.priority === 'high' ? 'High priority' : task.priority === 'medium' ? 'Medium priority' : 'Low priority'}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={busyTaskIds.has(task.id)}
                        onClick={() => onToggleComplete(task)}
                        className="rounded-lg border border-[#E2E8F0] px-2.5 py-1 text-xs font-medium text-[#1E293B] transition-colors hover:bg-[#F8FAFC] disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                      >
                        Complete
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Upcoming Deadlines */}
            <div className="flex flex-col border-t border-[#E2E8F0] pt-6 lg:border-t-0 lg:border-l lg:pl-6 lg:pt-0 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CalendarClock className="h-4 w-4 text-[#64748B]" aria-hidden="true" />
                  <h3 className="text-sm font-semibold text-[#1E293B] dark:text-slate-100">
                    Upcoming Deadlines
                  </h3>
                  <span className="text-xs tabular-nums text-[#64748B] dark:text-slate-400">
                    ({stats.upcomingCount})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('upcoming')}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#6366F1] hover:text-[#4F46E5]"
                >
                  <span>View Upcoming</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              {upcomingTasks.length === 0 ? (
                <div className="mt-3 rounded-lg bg-[#F8FAFC] px-4 py-5 text-sm text-[#64748B] dark:bg-slate-950/60 dark:text-slate-400">
                  No future deadlines scheduled yet.
                </div>
              ) : (
                <ul className="mt-3 divide-y divide-[#E2E8F0] dark:divide-slate-800">
                  {upcomingTasks.map((task) => (
                    <li key={task.id} className="flex items-center justify-between gap-3 py-2.5">
                      <div className="min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() => onEditTask(task)}
                          className="truncate text-left text-sm font-medium text-[#1E293B] hover:text-[#6366F1] dark:text-slate-200"
                        >
                          {task.title}
                        </button>
                        <div className="mt-0.5 text-xs text-[#64748B] dark:text-slate-400">
                          {task.project}
                        </div>
                      </div>
                      <span className="text-xs font-medium tabular-nums text-[#64748B] dark:text-slate-400 whitespace-nowrap shrink-0">
                        {formatShortDate(task.dueDate, todayISO)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Recent Tasks */}
      <section aria-label="Recent tasks">
        <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-4 dark:border-slate-800">
            <div>
              <h2 className="font-display text-base font-semibold text-[#1E293B] dark:text-slate-100">
                Recent Tasks
              </h2>
              <p className="mt-0.5 text-xs text-[#64748B] dark:text-slate-400">
                Latest updates across your active projects
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('tasks')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#6366F1] hover:text-[#4F46E5] whitespace-nowrap shrink-0"
            >
              <span>All tasks</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {recentTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
              <p className="text-sm font-medium text-[#1E293B] dark:text-slate-200">
                No tasks yet
              </p>
              <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
                Create your first task to start tracking daily progress.
              </p>
              <button
                type="button"
                onClick={onAddTask}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#6366F1] px-4 py-2 text-sm font-medium text-white hover:bg-[#4F46E5]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add Task</span>
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
              {recentTasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  todayISO={todayISO}
                  density={settings.density}
                  isBusy={busyTaskIds.has(task.id)}
                  onToggleComplete={onToggleComplete}
                  onChangeStatus={onChangeStatus}
                  onEdit={onEditTask}
                  onRequestDelete={onRequestDelete}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
