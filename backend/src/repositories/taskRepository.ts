import crypto from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import { getSupabaseClient } from '../config/supabase.js';
import type { TaskPriority, TaskQueryFilters, TaskRecord, TaskStatus } from '../types/task.js';
import { extractMissingColumn, mapSupabaseError } from '../utils/supabaseErrors.js';
import {
  HttpError,
  isValidPriority,
  isValidStatus,
  normalizeDateOnly,
  sanitizeTags,
} from '../utils/validation.js';

interface TaskRow {
  id: string;
  title: string;
  description: string | null;
  priority: string;
  status: string;
  due_date: string | null;
  category?: string | null;
  project?: string | null;
  tags?: string[] | null;
  created_at: string;
  updated_at: string;
  completed_at?: string | null;
}

export interface CreateTaskData {
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
  project: string;
  tags: string[];
  userId?: string | null;
}

export interface UpdateTaskData {
  title?: string;
  description?: string;
  priority?: TaskPriority;
  status?: TaskStatus;
  dueDate?: string;
  project?: string;
  tags?: string[];
  completedAt?: string | null;
}

function mapRowToTask(row: TaskRow): TaskRecord {
  const status: TaskStatus = isValidStatus(row.status) ? row.status : 'pending';
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? '',
    priority: isValidPriority(row.priority) ? row.priority : 'medium',
    status,
    dueDate: normalizeDateOnly(row.due_date),
    project: (row.project ?? row.category ?? 'Product') || 'Product',
    tags: Array.isArray(row.tags) ? row.tags : [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    completedAt: row.completed_at ?? (status === 'completed' ? row.updated_at : null),
  };
}

const OPTIONAL_TASK_COLUMNS = new Set(['tags', 'completed_at', 'project', 'user_id']);

async function mutateWithOptionalColumnFallback<T>(
  run: (payload: Record<string, unknown>) => Promise<{ data: T | null; error: any }>,
  initialPayload: Record<string, unknown>,
  context: string
): Promise<T> {
  const payload = { ...initialPayload };
  for (let attempt = 0; attempt < 5; attempt++) {
    const { data, error } = await run(payload);
    if (!error && data) {
      return data;
    }
    const missingCol = extractMissingColumn(error);
    if (missingCol && OPTIONAL_TASK_COLUMNS.has(missingCol) && missingCol in payload) {
      delete payload[missingCol];
      continue;
    }
    if (error) {
      throw mapSupabaseError(error, context);
    }
  }
  throw new Error(`Failed to ${context} after stripping optional columns.`);
}

export class TaskRepository {
  private get client(): SupabaseClient {
    return getSupabaseClient();
  }

  async listTasks(filters: TaskQueryFilters = {}): Promise<TaskRecord[]> {
    let query = this.client.from('tasks').select('*').order('created_at', { ascending: false });

    if (filters.status && isValidStatus(filters.status)) {
      query = query.eq('status', filters.status);
    }
    if (filters.priority && isValidPriority(filters.priority)) {
      query = query.eq('priority', filters.priority);
    }
    if (filters.project && filters.project !== 'all') {
      query = query.eq('category', filters.project);
    }
    if (filters.search && filters.search.trim()) {
      const term = filters.search.trim();
      query = query.or(`title.ilike.%${term}%,description.ilike.%${term}%`);
    }

    const { data, error } = await query;
    if (error) {
      throw mapSupabaseError(error, 'list tasks');
    }

    return ((data ?? []) as TaskRow[]).map(mapRowToTask);
  }

  async getTaskById(id: string): Promise<TaskRecord | null> {
    const { data, error } = await this.client.from('tasks').select('*').eq('id', id).maybeSingle();
    if (error) {
      throw mapSupabaseError(error, 'fetch task');
    }
    return data ? mapRowToTask(data as TaskRow) : null;
  }

  async createTask(input: CreateTaskData): Promise<TaskRecord> {
    const nowISO = new Date().toISOString();
    const payload: Record<string, unknown> = {
      id: crypto.randomUUID(),
      title: input.title,
      description: input.description,
      priority: input.priority,
      status: input.status,
      due_date: input.dueDate ? input.dueDate : null,
      category: input.project,
      tags: sanitizeTags(input.tags),
      created_at: nowISO,
      updated_at: nowISO,
      completed_at: input.status === 'completed' ? nowISO : null,
    };

    if (input.userId) {
      payload.user_id = input.userId;
    }

    const row = await mutateWithOptionalColumnFallback<TaskRow>(
      async (p) => {
        const res = await this.client.from('tasks').insert(p).select('*').single();
        return { data: res.data as TaskRow | null, error: res.error };
      },
      payload,
      'create task'
    );

    return mapRowToTask(row);
  }

  async updateTask(id: string, patch: UpdateTaskData): Promise<TaskRecord> {
    const nowISO = new Date().toISOString();
    const payload: Record<string, unknown> = {
      updated_at: nowISO,
    };

    if (patch.title !== undefined) payload.title = patch.title;
    if (patch.description !== undefined) payload.description = patch.description;
    if (patch.priority !== undefined) payload.priority = patch.priority;
    if (patch.status !== undefined) payload.status = patch.status;
    if (patch.dueDate !== undefined) payload.due_date = patch.dueDate ? patch.dueDate : null;
    if (patch.project !== undefined) payload.category = patch.project;
    if (patch.tags !== undefined) payload.tags = sanitizeTags(patch.tags);
    if (patch.completedAt !== undefined) payload.completed_at = patch.completedAt;

    const row = await mutateWithOptionalColumnFallback<TaskRow>(
      async (p) => {
        const res = await this.client.from('tasks').update(p).eq('id', id).select('*').single();
        return { data: res.data as TaskRow | null, error: res.error };
      },
      payload,
      'update task'
    );

    return mapRowToTask(row);
  }

  async deleteTask(id: string): Promise<void> {
    const { data, error } = await this.client
      .from('tasks')
      .delete()
      .eq('id', id)
      .select('id');

    if (error) {
      throw mapSupabaseError(error, 'delete task');
    }
    if (!data || data.length === 0) {
      throw new HttpError(404, 'Task not found.', 'NOT_FOUND');
    }
  }
}

export const taskRepository = new TaskRepository();
