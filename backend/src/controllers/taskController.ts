import type { Request, Response } from 'express';
import { authService } from '../services/authService.js';
import { taskService } from '../services/taskService.js';

export async function listTasks(req: Request, res: Response): Promise<void> {
  const tasks = await taskService.listTasks({
    search: typeof req.query.search === 'string' ? req.query.search : undefined,
    status: typeof req.query.status === 'string' ? req.query.status : undefined,
    priority: typeof req.query.priority === 'string' ? req.query.priority : undefined,
    project: typeof req.query.project === 'string' ? req.query.project : undefined,
    dueDate: typeof req.query.dueDate === 'string' ? req.query.dueDate : undefined,
  });
  res.json({ tasks });
}

export async function getTaskStats(_req: Request, res: Response): Promise<void> {
  const stats = await taskService.getStats();
  res.json({ stats });
}

export async function getTaskById(req: Request, res: Response): Promise<void> {
  const task = await taskService.getTaskById(String(req.params.id));
  res.json({ task });
}

export async function createTask(req: Request, res: Response): Promise<void> {
  const userId = await authService.resolveWorkspaceId(req.headers.authorization);
  const task = await taskService.createTask((req.body ?? {}) as Record<string, unknown>, userId);
  res.status(201).json({ task });
}

export async function updateTask(req: Request, res: Response): Promise<void> {
  const task = await taskService.updateTask(
    String(req.params.id),
    (req.body ?? {}) as Record<string, unknown>
  );
  res.json({ task });
}

export async function updateTaskStatus(req: Request, res: Response): Promise<void> {
  const status = (req.body as Record<string, unknown> | undefined)?.status;
  const task = await taskService.updateTaskStatus(String(req.params.id), status);
  res.json({ task });
}

export async function deleteTask(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  await taskService.deleteTask(id);
  res.json({ deletedId: id });
}
