import React from 'react';
import { AlertCircle, CalendarDays, CheckCircle2, Plus } from 'lucide-react';
import type { Task, TaskStatus, UserSettings } from '../types/task';
import {
  isTaskCompletedToday,
  isTaskDueToday,
  isTaskOverdue,
} from '../utils/taskLogic';
import { TaskItem } from '../components/TaskItem';

interface TodayViewProps {
  tasks: Task[];
  todayISO: string;
  searchQuery: string;
  settings: UserSettings;
  busyTaskIds: Set<string>;
  onToggleComplete: (task: Task) => void;
  onChangeStatus: (task: Task, status: TaskStatus) => void;
  onEditTask: (task: Task) => void;
  onRequestDelete: (task: Task) => void;
  onAddTask: () => void;
}

export const TodayView: React.FC<TodayViewProps> = ({
  tasks,
  todayISO,
  searchQuery,
  settings,
  busyTaskIds,
  onToggleComplete,
  onChangeStatus,
  onEditTask,
  onRequestDelete,
  onAddTask,
}) => {
  const query = searchQuery.trim().toLowerCase();
  const matching = tasks.filter((t) => {
    if (!query) return true;
    return (
      t.title.toLowerCase().includes(query) ||
      t.description.toLowerCase().includes(query) ||
      t.project.toLowerCase().includes(query)
    );
  });

  const overdueList = matching.filter((t) => isTaskOverdue(t, todayISO));
  const todayList = matching.filter(
    (t) => t.status !== 'completed' && isTaskDueToday(t, todayISO)
  );
  const completedTodayList = matching.filter((t) => isTaskCompletedToday(t, todayISO));

  const totalFocusCount = overdueList.length + todayList.length + completedTodayList.length;
  const progressPct =
    totalFocusCount > 0 ? Math.round((completedTodayList.length / totalFocusCount) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Daily Progress Header */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-[#1E293B] dark:text-slate-100">
              Daily Focus Progress
            </h2>
            <p className="mt-0.5 text-sm text-[#64748B] dark:text-slate-400">
              {completedTodayList.length} of {totalFocusCount} scheduled and overdue items completed
            </p>
          </div>
          <div className="font-display text-2xl font-semibold tabular-nums text-[#6366F1]">
            {progressPct}%
          </div>
        </div>

        <div
          className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#F1F5F9] dark:bg-slate-800"
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Today's completion percentage"
        >
          <div
            className="h-full rounded-full bg-[#22C55E] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {totalFocusCount === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-[#E2E8F0] bg-white px-6 py-16 text-center dark:border-slate-800 dark:bg-slate-900">
          <CalendarDays className="h-8 w-8 text-[#94A3B8]" aria-hidden="true" />
          <h3 className="mt-3 font-display text-base font-semibold text-[#1E293B] dark:text-slate-100">
            Nothing scheduled for today
          </h3>
          <p className="mt-1 max-w-sm text-sm text-[#64748B] dark:text-slate-400">
            Add a task with today's due date to keep your daily priorities organized.
          </p>
          <button
            type="button"
            onClick={onAddTask}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#6366F1] px-4 py-2 text-sm font-medium text-white hover:bg-[#4F46E5]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Task for Today</span>
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Overdue Section */}
          {overdueList.length > 0 && (
            <section
              aria-label="Overdue tasks"
              className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-3.5 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-[#EF4444]" aria-hidden="true" />
                  <h3 className="font-display text-sm font-semibold text-[#DC2626] dark:text-red-400">
                    Overdue
                  </h3>
                </div>
                <span className="text-xs font-medium tabular-nums text-[#64748B] dark:text-slate-400">
                  {overdueList.length}
                </span>
              </div>
              <div className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
                {overdueList.map((task) => (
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
            </section>
          )}

          {/* Today Section */}
          <section
            aria-label="Due today"
            className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-3.5 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-[#6366F1]" aria-hidden="true" />
                <h3 className="font-display text-sm font-semibold text-[#1E293B] dark:text-slate-100">
                  Today
                </h3>
              </div>
              <span className="text-xs font-medium tabular-nums text-[#64748B] dark:text-slate-400">
                {todayList.length}
              </span>
            </div>
            {todayList.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-[#64748B] dark:text-slate-400">
                All tasks scheduled for today are completed.
              </div>
            ) : (
              <div className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
                {todayList.map((task) => (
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
          </section>

          {/* Completed Today Section */}
          {completedTodayList.length > 0 && (
            <section
              aria-label="Completed today"
              className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-3.5 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#22C55E]" aria-hidden="true" />
                  <h3 className="font-display text-sm font-semibold text-[#1E293B] dark:text-slate-100">
                    Completed Today
                  </h3>
                </div>
                <span className="text-xs font-medium tabular-nums text-[#64748B] dark:text-slate-400">
                  {completedTodayList.length}
                </span>
              </div>
              <div className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
                {completedTodayList.map((task) => (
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
            </section>
          )}
        </div>
      )}
    </div>
  );
};
