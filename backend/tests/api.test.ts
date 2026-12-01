import test from 'node:test';
import assert from 'node:assert/strict';
import { computeTaskStats } from '../src/services/taskService.ts';
import {
  isValidISODate,
  isValidPriority,
  isValidStatus,
  isValidUUID,
  normalizeDateOnly,
  sanitizeTags,
} from '../src/utils/validation.ts';
import { extractMissingColumn } from '../src/utils/supabaseErrors.ts';
import type { TaskRecord } from '../src/types/task.ts';

test('validation helpers enforce domain constraints', () => {
  assert.equal(isValidPriority('high'), true);
  assert.equal(isValidPriority('urgent'), false);

  assert.equal(isValidStatus('in_progress'), true);
  assert.equal(isValidStatus('done'), false);

  assert.equal(isValidISODate('2026-12-01'), true);
  assert.equal(isValidISODate('12/01/2026'), false);

  assert.equal(isValidUUID('550e8400-e29b-41d4-a716-446655440000'), true);
  assert.equal(isValidUUID('task-101'), false);

  assert.equal(normalizeDateOnly('2026-12-01T00:00:00+00:00'), '2026-12-01');
  assert.equal(normalizeDateOnly(null), '');

  assert.deepEqual(sanitizeTags([' Pricing ', 'Q4', 'pricing', '', 'a', 'b', 'c', 'd', 'e']), [
    'pricing',
    'q4',
    'a',
    'b',
    'c',
    'd',
  ]);
});

test('computeTaskStats computes accurate dashboard summary', () => {
  const today = '2026-12-01';
  const tasks: TaskRecord[] = [
    {
      id: '550e8400-e29b-41d4-a716-446655440001',
      title: 'Done task',
      description: '',
      priority: 'low',
      status: 'completed',
      dueDate: today,
      project: 'Product',
      tags: [],
      createdAt: '2026-11-30T10:00:00.000Z',
      updatedAt: '2026-12-01T10:00:00.000Z',
      completedAt: '2026-12-01T10:00:00.000Z',
    },
    {
      id: '550e8400-e29b-41d4-a716-446655440002',
      title: 'Overdue task',
      description: '',
      priority: 'high',
      status: 'in_progress',
      dueDate: '2026-11-29',
      project: 'Engineering',
      tags: [],
      createdAt: '2026-11-28T10:00:00.000Z',
      updatedAt: '2026-11-29T10:00:00.000Z',
      completedAt: null,
    },
  ];

  const stats = computeTaskStats(tasks, today);
  assert.deepEqual(stats, {
    total: 2,
    completed: 1,
    pending: 1,
    inProgress: 1,
    overdue: 1,
    completionRate: 50,
  });
});

test('extractMissingColumn parses PostgREST and PostgreSQL missing column errors', () => {
  assert.equal(
    extractMissingColumn({
      code: 'PGRST204',
      message: "Could not find the 'tags' column of 'tasks' in the schema cache",
      details: '',
      hint: '',
      name: 'PostgrestError',
    }),
    'tags'
  );
  assert.equal(
    extractMissingColumn({
      code: '42703',
      message: 'column tasks.completed_at does not exist',
      details: '',
      hint: '',
      name: 'PostgrestError',
    }),
    'completed_at'
  );
});
