import { taskRepository } from '../repositories/taskRepository.js';
import { workspaceRepository } from '../repositories/workspaceRepository.js';
import type { TaskQueryFilters, TaskRecord, TaskStats, TaskStatus } from '../types/task.js';
import {
  HttpError,
  isValidISODate,
  isValidPriority,
  isValidStatus,
  isValidUUID,
  sanitizeTags,
} from '../utils/validation.js';

function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function computeTaskStats(tasks: TaskRecord[], todayISO: string = getTodayISO()): TaskStats {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === 'completed').length;
  const inProgress = tasks.filter((t) => t.status === 'in_progress').length;
  const pending = total - completed;
  const overdue = tasks.filter(
    (t) => t.status !== 'completed' && Boolean(t.dueDate) && t.dueDate < todayISO
  ).length;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  return { total, completed, pending, inProgress, overdue, completionRate };
}

export class TaskService {
  async listTasks(filters: TaskQueryFilters = {}): Promise<TaskRecord[]> {
    const tasks = await taskRepository.listTasks(filters);
    if (!filters.dueDate || filters.dueDate === 'all') {
      return tasks;
    }

    const today = getTodayISO();
    return tasks.filter((t) => {
      if (filters.dueDate === 'no_date') return !t.dueDate;
      if (filters.dueDate === 'today') return t.dueDate === today;
      if (filters.dueDate === 'overdue') {
        return t.status !== 'completed' && Boolean(t.dueDate) && t.dueDate < today;
      }
      if (filters.dueDate === 'upcoming') {
        return t.status !== 'completed' && Boolean(t.dueDate) && t.dueDate > today;
      }
      return true;
    });
  }

  async getTaskById(id: string): Promise<TaskRecord> {
    if (!isValidUUID(id)) {
      throw new HttpError(400, 'Invalid task id format (expected UUID).');
    }
    const task = await taskRepository.getTaskById(id);
    if (!task) {
      throw new HttpError(404, 'Task not found.');
    }
    return task;
  }

  async createTask(body: Record<string, unknown>, userId?: string): Promise<TaskRecord> {
    const title = typeof body.title === 'string' ? body.title.trim() : '';
    if (!title || title.length < 2) {
      throw new HttpError(400, 'Task title must be at least 2 characters.');
    }

    const { settings } = await workspaceRepository.getProfileAndSettings(userId);
    const priority = isValidPriority(body.priority) ? body.priority : settings.defaultPriority;
    const status = isValidStatus(body.status) ? body.status : 'pending';
    const dueDate = isValidISODate(body.dueDate) ? body.dueDate : '';
    const project =
      typeof body.project === 'string' && body.project.trim() ? body.project.trim() : 'Product';
    const description = typeof body.description === 'string' ? body.description.trim() : '';
    const tags = sanitizeTags(body.tags);

    return taskRepository.createTask({
      title,
      description,
      priority,
      status,
      dueDate,
      project,
      tags,
      userId: userId ?? null,
    });
  }

  async updateTask(id: string, body: Record<string, unknown>): Promise<TaskRecord> {
    const existing = await this.getTaskById(id);

    let nextTitle = existing.title;
    if (typeof body.title === 'string') {
      const trimmed = body.title.trim();
      if (!trimmed || trimmed.length < 2) {
        throw new HttpError(400, 'Task title must be at least 2 characters.');
      }
      nextTitle = trimmed;
    }

    const nextStatus = isValidStatus(body.status) ? body.status : existing.status;
    const nextPriority = isValidPriority(body.priority) ? body.priority : existing.priority;
    const nextDueDate =
      typeof body.dueDate === 'string'
        ? isValidISODate(body.dueDate) || body.dueDate === ''
          ? body.dueDate
          : existing.dueDate
        : existing.dueDate;
    const nextProject =
      typeof body.project === 'string' && body.project.trim()
        ? body.project.trim()
        : existing.project;
    const nextDescription =
      typeof body.description === 'string' ? body.description.trim() : existing.description;
    const nextTags = Array.isArray(body.tags) ? sanitizeTags(body.tags) : existing.tags;

    let nextCompletedAt = existing.completedAt;
    if (nextStatus === 'completed' && existing.status !== 'completed') {
      nextCompletedAt = new Date().toISOString();
    } else if (nextStatus !== 'completed') {
      nextCompletedAt = null;
    }

    return taskRepository.updateTask(id, {
      title: nextTitle,
      description: nextDescription,
      priority: nextPriority,
      status: nextStatus,
      dueDate: nextDueDate,
      project: nextProject,
      tags: nextTags,
      completedAt: nextCompletedAt,
    });
  }

  async updateTaskStatus(id: string, status: unknown): Promise<TaskRecord> {
    if (!isValidStatus(status)) {
      throw new HttpError(400, 'Status must be one of: pending, in_progress, completed.');
    }
    return this.updateTask(id, { status: status as TaskStatus });
  }

  async deleteTask(id: string): Promise<void> {
    if (!isValidUUID(id)) {
      throw new HttpError(400, 'Invalid task id format (expected UUID).');
    }
    await taskRepository.deleteTask(id);
  }

  async getStats(): Promise<TaskStats> {
    const tasks = await taskRepository.listTasks();
    return computeTaskStats(tasks);
  }
}

export const taskService = new TaskService();
