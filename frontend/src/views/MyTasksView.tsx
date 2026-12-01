import React, { useEffect, useState } from 'react';
import { ArrowUpDown, LayoutGrid, List, Plus, Search, X } from 'lucide-react';
import {
  PROJECTS,
  type DueDateFilter,
  type PriorityFilter,
  type SortOrder,
  type StatusFilter,
  type Task,
  type TaskSortKey,
  type TaskStatus,
  type TaskViewMode,
  type UserSettings,
} from '../types/task';
import { filterTasks, sortTasks } from '../utils/taskLogic';
import { TaskItem } from '../components/TaskItem';

interface MyTasksViewProps {
  tasks: Task[];
  todayISO: string;
  settings: UserSettings;
  searchQuery: string;
  selectedProject: string;
  busyTaskIds: Set<string>;
  onSearchChange: (value: string) => void;
  onProjectChange: (project: string) => void;
  onToggleComplete: (task: Task) => void;
  onChangeStatus: (task: Task, status: TaskStatus) => void;
  onEditTask: (task: Task) => void;
  onRequestDelete: (task: Task) => void;
  onAddTask: () => void;
}

const STATUS_TABS: Array<{ id: StatusFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'completed', label: 'Completed' },
  { id: 'overdue', label: 'Overdue' },
];

export const MyTasksView: React.FC<MyTasksViewProps> = ({
  tasks,
  todayISO,
  settings,
  searchQuery,
  selectedProject,
  busyTaskIds,
  onSearchChange,
  onProjectChange,
  onToggleComplete,
  onChangeStatus,
  onEditTask,
  onRequestDelete,
  onAddTask,
}) => {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('all');
  const [dueDateFilter, setDueDateFilter] = useState<DueDateFilter>('all');
  const [sortBy, setSortBy] = useState<TaskSortKey>('dueDate');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [viewMode, setViewMode] = useState<TaskViewMode>(settings.defaultView);

  useEffect(() => {
    setViewMode(settings.defaultView);
  }, [settings.defaultView]);

  const filtered = filterTasks(
    tasks,
    {
      search: searchQuery,
      status: statusFilter,
      priority: priorityFilter,
      dueDate: dueDateFilter,
      project: selectedProject,
    },
    todayISO
  );

  const sorted = sortTasks(filtered, sortBy, sortOrder);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    statusFilter !== 'all' ||
    priorityFilter !== 'all' ||
    dueDateFilter !== 'all' ||
    selectedProject !== 'all';

  const resetFilters = () => {
    onSearchChange('');
    setStatusFilter('all');
    setPriorityFilter('all');
    setDueDateFilter('all');
    onProjectChange('all');
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Status segmented tabs */}
          <div
            role="tablist"
            aria-label="Filter tasks by status"
            className="flex flex-wrap items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-1 dark:border-slate-800 dark:bg-slate-950"
          >
            {STATUS_TABS.map((tab) => {
              const active = statusFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setStatusFilter(tab.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-[#1E293B] shadow-xs dark:bg-slate-800 dark:text-slate-100'
                      : 'text-[#64748B] hover:text-[#1E293B] dark:text-slate-400 dark:hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* View toggle & count */}
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs tabular-nums text-[#64748B] dark:text-slate-400">
              Showing {sorted.length} of {tasks.length} tasks
            </span>

            <div className="flex items-center gap-1 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-1 dark:border-slate-800 dark:bg-slate-950">
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-label="List view"
                aria-pressed={viewMode === 'list'}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  viewMode === 'list'
                    ? 'bg-white text-[#1E293B] shadow-xs dark:bg-slate-800 dark:text-slate-100'
                    : 'text-[#64748B] hover:text-[#1E293B] dark:text-slate-400'
                }`}
              >
                <List className="h-3.5 w-3.5" aria-hidden="true" />
                <span>List</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                aria-pressed={viewMode === 'grid'}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-white text-[#1E293B] shadow-xs dark:bg-slate-800 dark:text-slate-100'
                    : 'text-[#64748B] hover:text-[#1E293B] dark:text-slate-400'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Grid</span>
              </button>
            </div>
          </div>
        </div>

        {/* Search + Filter Selects + Sort */}
        <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[#E2E8F0] pt-4 sm:grid-cols-2 lg:grid-cols-5 dark:border-slate-800">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Filter by title or tag..."
              aria-label="Filter tasks by title"
              className="h-9 w-full rounded-lg border border-[#E2E8F0] bg-white pl-8 pr-7 text-xs text-[#1E293B] placeholder:text-[#94A3B8] focus:border-[#6366F1] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear title filter"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#1E293B]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <select
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as PriorityFilter)}
            className="h-9 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs text-[#1E293B] focus:border-[#6366F1] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="all">All priorities</option>
            <option value="high">High priority</option>
            <option value="medium">Medium priority</option>
            <option value="low">Low priority</option>
          </select>

          <select
            aria-label="Filter by due date"
            value={dueDateFilter}
            onChange={(e) => setDueDateFilter(e.target.value as DueDateFilter)}
            className="h-9 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs text-[#1E293B] focus:border-[#6366F1] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="all">All due dates</option>
            <option value="overdue">Overdue</option>
            <option value="today">Due today</option>
            <option value="upcoming">Upcoming</option>
            <option value="no_date">No due date</option>
          </select>

          <select
            aria-label="Filter by project"
            value={selectedProject}
            onChange={(e) => onProjectChange(e.target.value)}
            className="h-9 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs text-[#1E293B] focus:border-[#6366F1] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="all">All projects</option>
            {PROJECTS.map((proj) => (
              <option key={proj} value={proj}>
                {proj}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1.5">
            <select
              aria-label="Sort tasks by"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as TaskSortKey)}
              className="h-9 flex-1 rounded-lg border border-[#E2E8F0] bg-white px-3 text-xs text-[#1E293B] focus:border-[#6366F1] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              <option value="dueDate">Sort: Due date</option>
              <option value="priority">Sort: Priority</option>
              <option value="createdAt">Sort: Created date</option>
            </select>
            <button
              type="button"
              onClick={() => setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
              aria-label={`Sort direction: ${sortOrder === 'asc' ? 'Ascending' : 'Descending'}`}
              title={sortOrder === 'asc' ? 'Ascending' : 'Descending'}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#64748B] transition-colors hover:bg-[#F8FAFC] hover:text-[#1E293B] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              <ArrowUpDown className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Task Results */}
      {sorted.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-[#E2E8F0] bg-white px-6 py-16 text-center dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-base font-semibold text-[#1E293B] dark:text-slate-100">
            {hasActiveFilters ? 'No matching tasks found' : 'No tasks in your workspace'}
          </h2>
          <p className="mt-1.5 max-w-sm text-sm text-[#64748B] dark:text-slate-400">
            {hasActiveFilters
              ? 'Try adjusting your search or filter criteria to see more tasks.'
              : 'Create a task to organize your priorities and deadlines.'}
          </p>
          <div className="mt-5 flex items-center gap-3">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-lg border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-medium text-[#1E293B] hover:bg-[#F8FAFC] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Clear filters
              </button>
            )}
            <button
              type="button"
              onClick={onAddTask}
              className="inline-flex items-center gap-2 rounded-lg bg-[#6366F1] px-4 py-2 text-sm font-medium text-white hover:bg-[#4F46E5]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Task</span>
            </button>
          </div>
        </div>
      ) : viewMode === 'list' ? (
        <div className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white divide-y divide-[#E2E8F0] dark:border-slate-800 dark:bg-slate-900 dark:divide-slate-800">
          {sorted.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              todayISO={todayISO}
              variant="row"
              density={settings.density}
              isBusy={busyTaskIds.has(task.id)}
              onToggleComplete={onToggleComplete}
              onChangeStatus={onChangeStatus}
              onEdit={onEditTask}
              onRequestDelete={onRequestDelete}
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {sorted.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              todayISO={todayISO}
              variant="card"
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
  );
};
