import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addDaysISO,
  computeDashboardStats,
  filterTasks,
  getTaskVisualState,
  groupUpcomingByDate,
  isTaskDueToday,
  isTaskOverdue,
  parseTagsInput,
  sortTasks,
  validateTaskForm,
} from './taskLogic';
import type { Task } from '../types/task';

const TODAY = '2026-11-30';

function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: 't-1',
    title: 'Sample task',
    description: '',
    priority: 'medium',
    status: 'pending',
    dueDate: TODAY,
    project: 'Product',
    tags: [],
    createdAt: '2026-11-28T10:00:00.000Z',
    updatedAt: '2026-11-28T10:00:00.000Z',
    completedAt: null,
    ...overrides,
  };
}

test('overdue and visual state detection respects completed status', () => {
  const overdueTask = makeTask({ dueDate: '2026-11-28', status: 'pending' });
  const completedOldTask = makeTask({ dueDate: '2026-11-28', status: 'completed' });
  const inProgressToday = makeTask({ dueDate: TODAY, status: 'in_progress' });

  assert.equal(isTaskOverdue(overdueTask, TODAY), true);
  assert.equal(getTaskVisualState(overdueTask, TODAY), 'overdue');

  assert.equal(isTaskOverdue(completedOldTask, TODAY), false);
  assert.equal(getTaskVisualState(completedOldTask, TODAY), 'completed');

  assert.equal(isTaskDueToday(inProgressToday, TODAY), true);
  assert.equal(getTaskVisualState(inProgressToday, TODAY), 'in_progress');
});

test('computeDashboardStats tallies counts and completion rates accurately', () => {
  const tasks: Task[] = [
    makeTask({ id: '1', status: 'completed', dueDate: TODAY, completedAt: `${TODAY}T09:00:00.000Z` }),
    makeTask({ id: '2', status: 'pending', dueDate: TODAY }),
    makeTask({ id: '3', status: 'in_progress', dueDate: addDaysISO(TODAY, -2) }),
    makeTask({ id: '4', status: 'pending', dueDate: addDaysISO(TODAY, 3) }),
  ];

  const stats = computeDashboardStats(tasks, TODAY);
  assert.equal(stats.total, 4);
  assert.equal(stats.completed, 1);
  assert.equal(stats.pending, 3);
  assert.equal(stats.inProgress, 1);
  assert.equal(stats.overdue, 1);
  assert.equal(stats.completionRate, 25);
  assert.equal(stats.dueTodayTotal, 2);
  assert.equal(stats.dueTodayCompleted, 1);
  assert.equal(stats.todayCompletionRate, 50);
  assert.equal(stats.upcomingCount, 1);
});

test('filterTasks handles search, status, priority, project, and due date filters', () => {
  const tasks: Task[] = [
    makeTask({ id: '1', title: 'Finalize Q4 pricing', priority: 'high', project: 'Product', dueDate: TODAY }),
    makeTask({ id: '2', title: 'Fix API timeout', priority: 'high', project: 'Engineering', status: 'in_progress', dueDate: '2026-11-29' }),
    makeTask({ id: '3', title: 'Archive old assets', priority: 'low', project: 'Design', status: 'completed', dueDate: '2026-11-25' }),
  ];

  const filteredBySearch = filterTasks(
    tasks,
    { search: 'pricing', status: 'all', priority: 'all', dueDate: 'all', project: 'all' },
    TODAY
  );
  assert.deepEqual(filteredBySearch.map((t) => t.id), ['1']);

  const filteredOverdue = filterTasks(
    tasks,
    { search: '', status: 'overdue', priority: 'high', dueDate: 'all', project: 'Engineering' },
    TODAY
  );
  assert.deepEqual(filteredOverdue.map((t) => t.id), ['2']);
});

test('sortTasks orders by priority and dueDate cleanly', () => {
  const tasks: Task[] = [
    makeTask({ id: 'low', priority: 'low', dueDate: '2026-12-05' }),
    makeTask({ id: 'high', priority: 'high', dueDate: '2026-12-02' }),
    makeTask({ id: 'nodate', priority: 'medium', dueDate: '' }),
  ];

  const byPriorityDesc = sortTasks(tasks, 'priority', 'desc');
  assert.deepEqual(byPriorityDesc.map((t) => t.id), ['high', 'nodate', 'low']);

  const byDueAsc = sortTasks(tasks, 'dueDate', 'asc');
  assert.deepEqual(byDueAsc.map((t) => t.id), ['high', 'low', 'nodate']);
});

test('groupUpcomingByDate groups future uncompleted tasks in chronological order', () => {
  const tasks: Task[] = [
    makeTask({ id: 't1', dueDate: addDaysISO(TODAY, 3), status: 'pending' }),
    makeTask({ id: 't2', dueDate: addDaysISO(TODAY, 1), status: 'in_progress' }),
    makeTask({ id: 't3', dueDate: TODAY, status: 'pending' }),
    makeTask({ id: 't4', dueDate: addDaysISO(TODAY, 1), status: 'completed' }),
  ];

  const groups = groupUpcomingByDate(tasks, TODAY);
  assert.equal(groups.length, 2);
  assert.equal(groups[0].date, addDaysISO(TODAY, 1));
  assert.deepEqual(groups[0].tasks.map((t) => t.id), ['t2']);
  assert.equal(groups[0].deadlineHint, 'In 1 day');
  assert.equal(groups[1].date, addDaysISO(TODAY, 3));
  assert.equal(groups[1].deadlineHint, 'In 3 days');
});

test('validateTaskForm enforces required title and valid fields', () => {
  const invalid = validateTaskForm({
    title: '   ',
    description: '',
    priority: 'medium',
    status: 'pending',
    dueDate: '2026-12-01',
    project: 'Product',
    tags: [],
  });
  assert.equal(invalid.title, 'Task title is required.');

  const valid = validateTaskForm({
    title: 'Ship release notes',
    description: 'Draft changelog for v2.4',
    priority: 'high',
    status: 'in_progress',
    dueDate: '2026-12-01',
    project: 'Product',
    tags: ['release'],
  });
  assert.deepEqual(valid, {});
});

test('parseTagsInput normalizes and deduplicates tags', () => {
  assert.deepEqual(parseTagsInput('#Strategy, Q4, strategy, roadmap '), ['strategy', 'q4', 'roadmap']);
});
