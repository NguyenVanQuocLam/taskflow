import type { Request, Response } from 'express';
import { authService } from '../services/authService.js';
import { taskService } from '../services/taskService.js';
import { workspaceService } from '../services/workspaceService.js';

export async function getBootstrap(req: Request, res: Response): Promise<void> {
  const workspaceId = await authService.resolveWorkspaceId(req.headers.authorization);
  const [tasks, workspace] = await Promise.all([
    taskService.listTasks(),
    workspaceService.getBootstrapSettings(workspaceId),
  ]);

  res.json({
    authenticated: true,
    profile: workspace.profile,
    settings: workspace.settings,
    tasks,
  });
}

export async function updateSettings(req: Request, res: Response): Promise<void> {
  const workspaceId = await authService.resolveWorkspaceId(req.headers.authorization);
  const result = await workspaceService.updateSettings(
    (req.body ?? {}) as Record<string, unknown>,
    workspaceId
  );
  res.json(result);
}
