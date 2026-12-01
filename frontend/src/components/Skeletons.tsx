import React from 'react';

export const DashboardSkeleton: React.FC = () => {
  return (
    <div className="space-y-8" aria-busy="true" aria-label="Loading workspace">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="rounded-xl border border-[#E2E8F0] bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between">
              <div className="h-4 w-24 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
              <div className="h-8 w-8 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
            </div>
            <div className="mt-4 h-8 w-16 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
            <div className="mt-2 h-3 w-32 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-[#E2E8F0] bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="h-5 w-40 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
        <div className="mt-4 h-2.5 w-full animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
        <div className="mt-6 space-y-3">
          {[0, 1, 2, 3].map((row) => (
            <div
              key={row}
              className="flex items-center justify-between border-t border-[#E2E8F0] pt-3 dark:border-slate-800"
            >
              <div className="flex items-center gap-3">
                <div className="h-5 w-5 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                <div className="space-y-1.5">
                  <div className="h-4 w-56 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                  <div className="h-3 w-36 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                </div>
              </div>
              <div className="h-4 w-20 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const TaskListSkeleton: React.FC<{ rows?: number }> = ({ rows = 5 }) => {
  return (
    <div
      className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white dark:border-slate-800 dark:bg-slate-900"
      aria-busy="true"
      aria-label="Loading tasks"
    >
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className={`flex items-center justify-between gap-4 px-5 py-4 ${
            i > 0 ? 'border-t border-[#E2E8F0] dark:border-slate-800' : ''
          }`}
        >
          <div className="flex items-center gap-3.5">
            <div className="h-5 w-5 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
            <div className="space-y-2">
              <div className="h-4 w-64 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
              <div className="h-3 w-44 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
            </div>
          </div>
          <div className="h-4 w-24 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
        </div>
      ))}
    </div>
  );
};
