import React, { useEffect, useRef, useState } from 'react';
import { Bell, Menu, Plus, Search, X } from 'lucide-react';
import type { Task, UserProfile } from '../types/task';
import { formatShortDate, isTaskDueToday, isTaskOverdue } from '../utils/taskLogic';
import { Avatar } from './Avatar';

interface TopBarProps {
  pageTitle: string;
  searchQuery: string;
  tasks: Task[];
  todayISO: string;
  profile: UserProfile;
  dueRemindersEnabled: boolean;
  onSearchChange: (value: string) => void;
  onOpenMobileMenu: () => void;
  onAddTask: () => void;
  onNavigateToday: () => void;
  onNavigateSettings: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  pageTitle,
  searchQuery,
  tasks,
  todayISO,
  profile,
  dueRemindersEnabled,
  onSearchChange,
  onOpenMobileMenu,
  onAddTask,
  onNavigateToday,
  onNavigateSettings,
}) => {
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!notifOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setNotifOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [notifOpen]);

  const urgentTasks = tasks.filter(
    (t) => t.status !== 'completed' && (isTaskOverdue(t, todayISO) || isTaskDueToday(t, todayISO))
  );

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-[#E2E8F0] bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8 dark:border-slate-800 dark:bg-slate-950/95">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E8F0] text-[#1E293B] hover:bg-[#F8FAFC] md:hidden dark:border-slate-800 dark:text-slate-100 dark:hover:bg-slate-900"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
        <h1 className="truncate font-display text-xl font-semibold tracking-tight text-[#1E293B] sm:text-2xl dark:text-slate-100">
          {pageTitle}
        </h1>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative hidden w-64 sm:block lg:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search tasks..."
            aria-label="Search tasks"
            className="h-9 w-full rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] pl-9 pr-8 text-sm text-[#1E293B] placeholder:text-[#64748B] focus:border-[#6366F1] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6366F1]/20 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-950"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#64748B] hover:text-[#1E293B] dark:hover:text-slate-100"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        {dueRemindersEnabled && (
          <div ref={notifRef} className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              aria-label={`Due task reminders (${urgentTasks.length})`}
              aria-expanded={notifOpen}
              className={`relative flex h-9 items-center justify-center gap-1.5 rounded-lg border border-[#E2E8F0] bg-white text-[#64748B] transition-colors hover:bg-[#F8FAFC] hover:text-[#1E293B] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 ${
                urgentTasks.length > 0 ? 'px-2.5' : 'w-9'
              }`}
            >
              <Bell className="h-4 w-4 shrink-0" aria-hidden="true" />
              {urgentTasks.length > 0 && (
                <span className="text-xs font-medium tabular-nums text-[#1E293B] dark:text-slate-200">
                  {urgentTasks.length}
                </span>
              )}
            </button>

            {notifOpen && (
              <div
                role="region"
                aria-label="Task reminders"
                className="absolute right-0 top-11 z-40 w-80 rounded-xl border border-[#E2E8F0] bg-white p-4 shadow-lg dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5 dark:border-slate-800">
                  <span className="text-sm font-semibold text-[#1E293B] dark:text-slate-100">
                    Due & Overdue
                  </span>
                  <span className="text-xs tabular-nums text-[#64748B] dark:text-slate-400">
                    {urgentTasks.length} active
                  </span>
                </div>

                {urgentTasks.length === 0 ? (
                  <p className="py-4 text-center text-xs text-[#64748B] dark:text-slate-400">
                    All caught up. No overdue or due-today tasks.
                  </p>
                ) : (
                  <ul className="mt-2 max-h-60 divide-y divide-[#E2E8F0] overflow-y-auto dark:divide-slate-800">
                    {urgentTasks.slice(0, 6).map((t) => (
                      <li key={t.id} className="py-2.5">
                        <button
                          type="button"
                          onClick={() => {
                            setNotifOpen(false);
                            onNavigateToday();
                          }}
                          className="w-full text-left hover:text-[#6366F1]"
                        >
                          <div className="truncate text-xs font-medium text-[#1E293B] dark:text-slate-200">
                            {t.title}
                          </div>
                          <div className="mt-0.5 text-xs text-[#64748B] dark:text-slate-400">
                            {isTaskOverdue(t, todayISO) ? 'Overdue' : 'Due today'} ·{' '}
                            {formatShortDate(t.dueDate, todayISO)} · {t.project}
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    onNavigateToday();
                  }}
                  className="mt-3 w-full rounded-lg border border-[#E2E8F0] py-1.5 text-xs font-medium text-[#1E293B] transition-colors hover:bg-[#F8FAFC] dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  View Today's Schedule
                </button>
              </div>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={onNavigateSettings}
          aria-label={`Open profile settings for ${profile.name}`}
          className="hidden rounded-lg focus-visible:outline-2 focus-visible:outline-[#6366F1] sm:block"
        >
          <Avatar src={profile.avatarUrl} name={profile.name} size="md" />
        </button>

        <button
          type="button"
          onClick={onAddTask}
          className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#6366F1] px-3.5 text-sm font-medium text-white transition-colors hover:bg-[#4F46E5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6366F1] whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Add Task</span>
        </button>
      </div>
    </header>
  );
};
