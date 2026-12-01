import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Circle,
  Flag,
  Folder,
  MoreHorizontal,
  Pencil,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  PRIORITY_LABELS,
  STATUS_LABELS,
  type Task,
  type TaskPriority,
  type TaskStatus,
  type TaskVisualState,
} from '../types/task';
import { formatShortDate, getTaskVisualState } from '../utils/taskLogic';

interface TaskItemProps {
  task: Task;
  todayISO: string;
  variant?: 'row' | 'card';
  density?: 'comfortable' | 'compact';
  isBusy?: boolean;
  onToggleComplete: (task: Task) => void;
  onChangeStatus: (task: Task, status: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onRequestDelete: (task: Task) => void;
}

const PRIORITY_TEXT_CLASS: Record<TaskPriority, string> = {
  high: 'text-[#DC2626] dark:text-red-400',
  medium: 'text-[#D97706] dark:text-amber-400',
  low: 'text-[#64748B] dark:text-slate-400',
};

const STATE_TEXT_CLASS: Record<TaskVisualState, string> = {
  completed: 'text-[#16A34A] dark:text-emerald-400',
  overdue: 'text-[#DC2626] dark:text-red-400',
  in_progress: 'text-[#4F46E5] dark:text-indigo-400',
  pending: 'text-[#64748B] dark:text-slate-400',
};

function renderStateIcon(state: TaskVisualState) {
  switch (state) {
    case 'completed':
      return <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
    case 'overdue':
      return <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
    case 'in_progress':
      return <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
    default:
      return <Circle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
  }
}

export const TaskItem: React.FC<TaskItemProps> = ({
  task,
  todayISO,
  variant = 'row',
  density = 'comfortable',
  isBusy = false,
  onToggleComplete,
  onChangeStatus,
  onEdit,
  onRequestDelete,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [menuOpen]);

  const visualState = getTaskVisualState(task, todayISO);
  const isCompleted = task.status === 'completed';
  const formattedDue = formatShortDate(task.dueDate, todayISO);
  const padClass =
    variant === 'card'
      ? 'p-5'
      : density === 'compact'
        ? 'px-4 py-3'
        : 'px-5 py-4';

  const actionsMenu = (
    <div ref={menuRef} className="relative shrink-0">
      <button
        type="button"
        disabled={isBusy}
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        aria-label={`Actions for "${task.title}"`}
        className="flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-[#F8FAFC] hover:text-[#1E293B] focus-visible:outline-2 focus-visible:outline-[#6366F1] disabled:opacity-50 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
      >
        <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
      </button>

      {menuOpen && (
        <div
          role="menu"
          className="absolute right-0 top-9 z-30 w-48 rounded-xl border border-[#E2E8F0] bg-white py-1.5 shadow-lg dark:border-slate-800 dark:bg-slate-900"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setMenuOpen(false);
              onEdit(task);
            }}
            className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-sm text-[#1E293B] transition-colors hover:bg-[#F8FAFC] dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Pencil className="h-3.5 w-3.5 text-[#64748B]" aria-hidden="true" />
            <span>Edit task</span>
          </button>

          {task.status !== 'in_progress' && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onChangeStatus(task, 'in_progress');
              }}
              className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-sm text-[#1E293B] transition-colors hover:bg-[#F8FAFC] dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Clock className="h-3.5 w-3.5 text-[#6366F1]" aria-hidden="true" />
              <span>Mark in progress</span>
            </button>
          )}

          {task.status !== 'pending' && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onChangeStatus(task, 'pending');
              }}
              className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-sm text-[#1E293B] transition-colors hover:bg-[#F8FAFC] dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5 text-[#64748B]" aria-hidden="true" />
              <span>Mark pending</span>
            </button>
          )}

          {task.status !== 'completed' && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onChangeStatus(task, 'completed');
              }}
              className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-sm text-[#1E293B] transition-colors hover:bg-[#F8FAFC] dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-[#22C55E]" aria-hidden="true" />
              <span>Mark completed</span>
            </button>
          )}

          <div className="my-1 border-t border-[#E2E8F0] dark:border-slate-800" />

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setMenuOpen(false);
              onRequestDelete(task);
            }}
            className="flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-sm text-[#DC2626] transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Delete task</span>
          </button>
        </div>
      )}
    </div>
  );

  const checkboxControl = (
    <button
      type="button"
      disabled={isBusy}
      onClick={() => onToggleComplete(task)}
      aria-label={
        isCompleted
          ? `Mark "${task.title}" as pending`
          : `Mark "${task.title}" as completed`
      }
      aria-pressed={isCompleted}
      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6366F1] disabled:opacity-50 ${
        isCompleted
          ? 'border-[#22C55E] bg-[#22C55E] text-white'
          : 'border-[#CBD5E1] bg-white hover:border-[#6366F1] dark:border-slate-600 dark:bg-slate-950 dark:hover:border-[#6366F1]'
      }`}
    >
      {isCompleted && <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />}
    </button>
  );

  if (variant === 'card') {
    return (
      <article className="flex h-full flex-col justify-between rounded-xl border border-[#E2E8F0] bg-white p-5 transition-colors hover:border-[#CBD5E1] dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700">
        <div>
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              {checkboxControl}
              <div className="min-w-0">
                <h3
                  className={`text-sm font-semibold leading-snug ${
                    isCompleted
                      ? 'text-[#64748B] line-through dark:text-slate-500'
                      : 'text-[#1E293B] dark:text-slate-100'
                  }`}
                >
                  {task.title}
                </h3>
              </div>
            </div>
            {actionsMenu}
          </div>

          {task.description && (
            <p className="mt-2.5 line-clamp-2 pl-8 text-xs leading-relaxed text-[#64748B] dark:text-slate-400">
              {task.description}
            </p>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 border-t border-[#E2E8F0] pt-3.5 text-xs dark:border-slate-800">
          <span className={`inline-flex items-center gap-1 font-medium ${STATE_TEXT_CLASS[visualState]}`}>
            {renderStateIcon(visualState)}
            <span>{STATUS_LABELS[visualState]}</span>
          </span>
          <span aria-hidden="true" className="text-[#CBD5E1] dark:text-slate-700">
            ·
          </span>
          <span className={`inline-flex items-center gap-1 font-medium ${PRIORITY_TEXT_CLASS[task.priority]}`}>
            <Flag className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{PRIORITY_LABELS[task.priority]}</span>
          </span>
          <span aria-hidden="true" className="text-[#CBD5E1] dark:text-slate-700">
            ·
          </span>
          <span className="inline-flex items-center gap-1 tabular-nums text-[#64748B] dark:text-slate-400">
            <Calendar className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{formattedDue}</span>
          </span>
          <span aria-hidden="true" className="text-[#CBD5E1] dark:text-slate-700">
            ·
          </span>
          <span className="inline-flex items-center gap-1 text-[#64748B] dark:text-slate-400">
            <Folder className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{task.project}</span>
          </span>
        </div>
      </article>
    );
  }

  return (
    <div
      className={`group flex items-start justify-between gap-4 transition-colors hover:bg-[#F8FAFC]/80 dark:hover:bg-slate-800/40 ${padClass}`}
    >
      <div className="flex min-w-0 flex-1 items-start gap-3.5">
        {checkboxControl}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
            <button
              type="button"
              onClick={() => onEdit(task)}
              className={`text-left text-sm font-medium transition-colors hover:text-[#6366F1] focus-visible:outline-2 focus-visible:outline-[#6366F1] ${
                isCompleted
                  ? 'text-[#64748B] line-through dark:text-slate-500'
                  : 'text-[#1E293B] dark:text-slate-100'
              }`}
            >
              {task.title}
            </button>
            <span className={`inline-flex items-center gap-1 text-xs font-medium ${STATE_TEXT_CLASS[visualState]}`}>
              {renderStateIcon(visualState)}
              <span>{STATUS_LABELS[visualState]}</span>
            </span>
          </div>

          {task.description && (
            <p className="mt-1 line-clamp-1 text-xs text-[#64748B] dark:text-slate-400">
              {task.description}
            </p>
          )}

          <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#64748B] dark:text-slate-400">
            <span className={`inline-flex items-center gap-1 font-medium ${PRIORITY_TEXT_CLASS[task.priority]}`}>
              <Flag className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>{PRIORITY_LABELS[task.priority]}</span>
            </span>
            <span aria-hidden="true" className="text-[#CBD5E1] dark:text-slate-700">
              ·
            </span>
            <span
              className={`inline-flex items-center gap-1 tabular-nums ${
                visualState === 'overdue' ? 'font-medium text-[#DC2626] dark:text-red-400' : ''
              }`}
            >
              <Calendar className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>{formattedDue}</span>
            </span>
            <span aria-hidden="true" className="text-[#CBD5E1] dark:text-slate-700">
              ·
            </span>
            <span className="inline-flex items-center gap-1">
              <Folder className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>{task.project}</span>
            </span>
            {task.tags.length > 0 && (
              <>
                <span aria-hidden="true" className="text-[#CBD5E1] dark:text-slate-700">
                  ·
                </span>
                <span className="text-[#64748B] dark:text-slate-500">
                  {task.tags.map((tag) => `#${tag}`).join(' ')}
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1 pt-0.5">
        <button
          type="button"
          onClick={() => onEdit(task)}
          aria-label={`Edit "${task.title}"`}
          className="hidden h-8 items-center rounded-lg px-2.5 text-xs font-medium text-[#64748B] transition-colors hover:bg-slate-100 hover:text-[#1E293B] group-hover:inline-flex dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
        >
          Edit
        </button>
        {actionsMenu}
      </div>
    </div>
  );
};
