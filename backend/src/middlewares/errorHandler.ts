import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { HttpError } from '../utils/validation.js';

export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>
): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    error: `Route ${req.method} ${req.originalUrl} not found.`,
    code: 'NOT_FOUND',
  });
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof HttpError) {
    res.status(err.status).json({
      error: err.message,
      ...(err.code ? { code: err.code } : {}),
    });
    return;
  }

  const message =
    err instanceof Error ? err.message : 'An unexpected server error occurred.';
  console.error('[TaskFlow API Error]', err);
  res.status(500).json({
    error: message,
    code: 'INTERNAL_ERROR',
  });
}
