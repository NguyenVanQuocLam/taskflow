import React, { useEffect, useRef, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import {
  PROJECTS,
  type Task,
  type TaskFormInput,
  type TaskPriority,
  type TaskStatus,
} from '../types/task';
import { getLocalTodayISO, parseTagsInput, validateTaskForm } from '../utils/taskLogic';

interface TaskModalProps {
  open: boolean;
  editingTask: Task | null;
  defaultPriority: TaskPriority;
  defaultProject?: string;
  isSaving: boolean;
  serverError: string | null;
  onClose: () => void;
  onSubmit: (input: TaskFormInput, taskId?: string) => Promise<void>;
}

export const TaskModal: React.FC<TaskModalProps> = ({
  open,
  editingTask,
  defaultPriority,
  defaultProject,
  isSaving,
  serverError,
  onClose,
  onSubmit,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>(defaultPriority);
  const [status, setStatus] = useState<TaskStatus>('pending');
  const [dueDate, setDueDate] = useState('');
  const [project, setProject] = useState('Product');
  const [tagsText, setTagsText] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description);
      setPriority(editingTask.priority);
      setStatus(editingTask.status);
      setDueDate(editingTask.dueDate);
      setProject(editingTask.project);
      setTagsText(editingTask.tags.join(', '));
    } else {
      setTitle('');
      setDescription('');
      setPriority(defaultPriority);
      setStatus('pending');
      setDueDate(getLocalTodayISO());
      setProject(defaultProject && defaultProject !== 'all' ? defaultProject : 'Product');
      setTagsText('');
    }
    setErrors({});
    const timer = window.setTimeout(() => {
      titleInputRef.current?.focus();
    }, 30);
    return () => window.clearTimeout(timer);
  }, [open, editingTask, defaultPriority, defaultProject]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSaving) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, isSaving, onClose]);

  if (!open) return null;

  const isEdit = Boolean(editingTask);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: TaskFormInput = {
      title: title.trim(),
      description: description.trim(),
      priority,
      status,
      dueDate,
      project,
      tags: parseTagsInput(tagsText),
    };

    const validationErrors = validateTaskForm(payload);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    await onSubmit(payload, editingTask?.id);
  };

  const parsedTags = parseTagsInput(tagsText);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
    >
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-xl border border-[#E2E8F0] bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-4 dark:border-slate-800">
          <h2
            id="task-modal-title"
            className="font-display text-lg font-semibold text-[#1E293B] dark:text-slate-100"
          >
            {isEdit ? 'Edit Task' : 'Create Task'}
          </h2>
          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#64748B] transition-colors hover:bg-[#F8FAFC] hover:text-[#1E293B] disabled:opacity-50 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4 p-6">
          {serverError && (
            <div
              role="alert"
              className="rounded-lg border border-[#EF4444]/30 bg-[#EF4444]/5 px-3.5 py-2.5 text-sm text-[#DC2626] dark:text-red-400"
            >
              {serverError}
            </div>
          )}

          <div>
            <label
              htmlFor="task-title-input"
              className="block text-sm font-medium text-[#1E293B] dark:text-slate-200"
            >
              Task title <span className="text-[#EF4444]">*</span>
            </label>
            <input
              ref={titleInputRef}
              id="task-title-input"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: '' }));
              }}
              placeholder="e.g., Finalize Q4 product roadmap"
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'task-title-error' : undefined}
              className={`mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#1E293B] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 dark:bg-slate-950 dark:text-slate-100 ${
                errors.title
                  ? 'border-[#EF4444] focus:ring-[#EF4444]/20'
                  : 'border-[#E2E8F0] focus:border-[#6366F1] focus:ring-[#6366F1]/20 dark:border-slate-700'
              }`}
            />
            {errors.title && (
              <p id="task-title-error" className="mt-1.5 text-xs font-medium text-[#DC2626] dark:text-red-400">
                {errors.title}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="task-desc-input"
              className="block text-sm font-medium text-[#1E293B] dark:text-slate-200"
            >
              Description
            </label>
            <textarea
              id="task-desc-input"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add context, links, or acceptance notes..."
              className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#1E293B] placeholder:text-[#94A3B8] focus:border-[#6366F1] focus:outline-none focus:ring-2 focus:ring-[#6366F1]/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            {errors.description && (
              <p className="mt-1 text-xs font-medium text-[#DC2626] dark:text-red-400">
                {errors.description}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="task-priority-select"
                className="block text-sm font-medium text-[#1E293B] dark:text-slate-200"
              >
                Priority
              </label>
              <select
                id="task-priority-select"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2.5 text-sm text-[#1E293B] focus:border-[#6366F1] focus:outline-none focus:ring-2 focus:ring-[#6366F1]/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="task-status-select"
                className="block text-sm font-medium text-[#1E293B] dark:text-slate-200"
              >
                Status
              </label>
              <select
                id="task-status-select"
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2.5 text-sm text-[#1E293B] focus:border-[#6366F1] focus:outline-none focus:ring-2 focus:ring-[#6366F1]/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="task-due-input"
                className="block text-sm font-medium text-[#1E293B] dark:text-slate-200"
              >
                Due date
              </label>
              <input
                id="task-due-input"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2.5 text-sm tabular-nums text-[#1E293B] focus:border-[#6366F1] focus:outline-none focus:ring-2 focus:ring-[#6366F1]/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              {errors.dueDate && (
                <p className="mt-1 text-xs font-medium text-[#DC2626] dark:text-red-400">
                  {errors.dueDate}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="task-project-select"
                className="block text-sm font-medium text-[#1E293B] dark:text-slate-200"
              >
                Project / Category
              </label>
              <select
                id="task-project-select"
                value={project}
                onChange={(e) => setProject(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2.5 text-sm text-[#1E293B] focus:border-[#6366F1] focus:outline-none focus:ring-2 focus:ring-[#6366F1]/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                {PROJECTS.map((proj) => (
                  <option key={proj} value={proj}>
                    {proj}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="task-tags-input"
              className="block text-sm font-medium text-[#1E293B] dark:text-slate-200"
            >
              Tags <span className="font-normal text-[#64748B] dark:text-slate-400">(optional, comma-separated)</span>
            </label>
            <input
              id="task-tags-input"
              type="text"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
              placeholder="e.g., roadmap, q4, review"
              className="mt-1.5 w-full rounded-lg border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-sm text-[#1E293B] placeholder:text-[#94A3B8] focus:border-[#6366F1] focus:outline-none focus:ring-2 focus:ring-[#6366F1]/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            {parsedTags.length > 0 && (
              <p className="mt-1.5 text-xs text-[#64748B] dark:text-slate-400">
                Preview: {parsedTags.map((t) => `#${t}`).join(' · ')}
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[#E2E8F0] pt-4 dark:border-slate-800">
            <button
              type="button"
              disabled={isSaving}
              onClick={onClose}
              className="rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-medium text-[#1E293B] transition-colors hover:bg-[#F8FAFC] disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 rounded-lg bg-[#6366F1] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#4F46E5] disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {isSaving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              <span>{isSaving ? 'Saving...' : 'Save Task'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
