import React, { useState } from 'react';
import { CheckCircle2, Folder, RotateCcw, Search, Trash2, X } from 'lucide-react';
import { PROJECTS, type Task } from '../types/task';
import { formatShortDate } from '../utils/taskLogic';

interface CompletedViewProps {
  tasks: Task[];
  todayISO: string;
  searchQuery: string;
  busyTaskIds: Set<string>;
  onSearchChange: (value: string) => void;
  onRestoreTask: (task: Task) => void;
  onRequestDelete: (task: Task) => void;
}

export const CompletedView: React.FC<CompletedViewProps> = ({
  tasks,
  todayISO,
  searchQuery,
  busyTaskIds,
  onSearchChange,
  onRestoreTask,
  onRequestDelete,
}) => {
  const [projectFilter, setProjectFilter] = useState('all');

  const query = searchQuery.trim().toLowerCase();
  const completedTasks = tasks
    .filter((t) => t.status === 'completed')
    .filter((t) => {
      if (projectFilter !== 'all' && t.project !== projectFilter) return false;
      if (!query) return true;
      return (
        t.title.toLowerCase().includes(query) ||
        t.description.toLowerCase().includes(query) ||
        t.project.toLowerCase().includes(query)
      );
    })
    .sort((a, b) => {
      const aTime = a.completedAt || a.updatedAt;
      const bTime = b.completedAt || b.updatedAt;
      return bTime.localeCompare(aTime);
    });

  return (
    <div className="space-y-6">
      {/* Search & Project Filter Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-[#E2E8F0] bg-white p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:max-w-xs">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search completed tasks..."
              aria-label="Search completed tasks"
              className="h-9 w-full rounded-lg border border-[#E2E8F0] bg-white pl-8 pr-7 text-xs text-[#1E293B] placeholder:text-[#94A3B8] focus:border-[#6366F1] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[#64748B]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <select
            aria-label="Filter completed tasks by project"
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value)}
            className="h-9 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs text-[#1E293B] focus:border-[#6366F1] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="all">All projects</option>
            {PROJECTS.map((proj) => (
              <option key={proj} value={proj}>
                {proj}
              </option>
            ))}
          </select>
        </div>

        <span className="text-xs tabular-nums text-[#64748B] dark:text-slate-400">
          {completedTasks.length} completed {completedTasks.length === 1 ? 'task' : 'tasks'}
        </span>
      </div>

      {/* Completed List */}
      {completedTasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-[#E2E8F0] bg-white px-6 py-16 text-center dark:border-slate-800 dark:bg-slate-900">
          <CheckCircle2 className="h-8 w-8 text-[#94A3B8]" aria-hidden="true" />
          <h2 className="mt-3 font-display text-base font-semibold text-[#1E293B] dark:text-slate-100">
            No completed tasks found
          </h2>
          <p className="mt-1 max-w-sm text-sm text-[#64748B] dark:text-slate-400">
            {query || projectFilter !== 'all'
              ? 'No completed tasks match your current filters.'
              : 'Tasks you mark as completed will appear here for reference or restoration.'}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white divide-y divide-[#E2E8F0] dark:border-slate-800 dark:bg-slate-900 dark:divide-slate-800">
          {completedTasks.map((task) => {
            const completedDateISO = (task.completedAt || task.updatedAt).slice(0, 10);
            const busy = busyTaskIds.has(task.id);

            return (
              <div
                key={task.id}
                className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#22C55E]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[#1E293B] dark:text-slate-100">
                      {task.title}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#64748B] dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Folder className="h-3 w-3" aria-hidden="true" />
                        <span>{task.project}</span>
                      </span>
                      <span aria-hidden="true" className="text-[#CBD5E1] dark:text-slate-700">
                        ·
                      </span>
                      <span className="tabular-nums">
                        Completed {formatShortDate(completedDateISO, todayISO)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 pl-7 sm:pl-0">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onRestoreTask(task)}
                    aria-label={`Restore "${task.title}" to pending`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white px-3 py-1.5 text-xs font-medium text-[#1E293B] transition-colors hover:bg-[#F8FAFC] disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Restore</span>
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onRequestDelete(task)}
                    aria-label={`Delete "${task.title}"`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-red-50 hover:text-[#DC2626] disabled:opacity-50 dark:text-slate-400 dark:hover:bg-red-950/30 dark:hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
