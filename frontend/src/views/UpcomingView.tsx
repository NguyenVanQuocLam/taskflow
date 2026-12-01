import React from 'react';
import { CalendarClock, Plus } from 'lucide-react';
import type { Task, TaskStatus, UserSettings } from '../types/task';
import { groupUpcomingByDate } from '../utils/taskLogic';
import { TaskItem } from '../components/TaskItem';

interface UpcomingViewProps {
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

export const UpcomingView: React.FC<UpcomingViewProps> = ({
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
  const filtered = tasks.filter((t) => {
    if (!query) return true;
    return (
      t.title.toLowerCase().includes(query) ||
      t.description.toLowerCase().includes(query) ||
      t.project.toLowerCase().includes(query)
    );
  });

  const groups = groupUpcomingByDate(filtered, todayISO);

  if (groups.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-[#E2E8F0] bg-white px-6 py-16 text-center dark:border-slate-800 dark:bg-slate-900">
        <CalendarClock className="h-8 w-8 text-[#94A3B8]" aria-hidden="true" />
        <h2 className="mt-3 font-display text-base font-semibold text-[#1E293B] dark:text-slate-100">
          {query ? 'No matching upcoming tasks' : 'No upcoming deadlines'}
        </h2>
        <p className="mt-1 max-w-sm text-sm text-[#64748B] dark:text-slate-400">
          {query
            ? 'Clear your search query to view all scheduled future tasks.'
            : 'Plan ahead by creating tasks with future due dates.'}
        </p>
        <button
          type="button"
          onClick={onAddTask}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#6366F1] px-4 py-2 text-sm font-medium text-white hover:bg-[#4F46E5]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Schedule Task</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {groups.map((group) => (
        <section
          key={group.date}
          aria-label={`Upcoming tasks for ${group.label}`}
          className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="flex items-center justify-between border-b border-[#E2E8F0] px-5 py-3.5 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <h2 className="font-display text-sm font-semibold text-[#1E293B] dark:text-slate-100">
                {group.label}
              </h2>
              <span aria-hidden="true" className="text-[#CBD5E1] dark:text-slate-700">
                ·
              </span>
              <span className="text-xs font-medium text-[#6366F1] dark:text-indigo-400">
                {group.deadlineHint}
              </span>
            </div>
            <span className="text-xs tabular-nums text-[#64748B] dark:text-slate-400">
              {group.tasks.length} {group.tasks.length === 1 ? 'task' : 'tasks'}
            </span>
          </div>

          <div className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
            {group.tasks.map((task) => (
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
      ))}
    </div>
  );
};
