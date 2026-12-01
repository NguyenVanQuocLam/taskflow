import type { Request, Response } from 'express';
import { authService } from '../services/authService.js';

export async function login(req: Request, res: Response): Promise<void> {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const result = await authService.login(body.email, body.password);
  res.json(result);
}

export async function register(req: Request, res: Response): Promise<void> {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const result = await authService.register(body.name, body.email, body.password);
  res.status(201).json(result);
}

export async function logout(req: Request, res: Response): Promise<void> {
  const result = await authService.logout(req.headers.authorization);
  res.json(result);
}
