import type { Request, Response } from 'express';
import { categoryRepository } from '../repositories/categoryRepository.js';
import { HttpError, isValidUUID } from '../utils/validation.js';

export async function listCategories(_req: Request, res: Response): Promise<void> {
  const categories = await categoryRepository.listCategories();
  res.json({ categories });
}

export async function createCategory(req: Request, res: Response): Promise<void> {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  if (!name || name.length < 2) {
    throw new HttpError(400, 'Category name must be at least 2 characters.');
  }
  const color =
    typeof body.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(body.color.trim())
      ? body.color.trim()
      : '#6366F1';
  const category = await categoryRepository.createCategory(name, color);
  res.status(201).json({ category });
}

export async function updateCategory(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  if (!isValidUUID(id)) {
    throw new HttpError(400, 'Invalid category id format (expected UUID).');
  }
  const body = (req.body ?? {}) as Record<string, unknown>;
  const patch: { name?: string; color?: string } = {};
  if (typeof body.name === 'string') {
    const trimmed = body.name.trim();
    if (!trimmed || trimmed.length < 2) {
      throw new HttpError(400, 'Category name must be at least 2 characters.');
    }
    patch.name = trimmed;
  }
  if (typeof body.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(body.color.trim())) {
    patch.color = body.color.trim();
  }
  const category = await categoryRepository.updateCategory(id, patch);
  res.json({ category });
}

export async function deleteCategory(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  if (!isValidUUID(id)) {
    throw new HttpError(400, 'Invalid category id format (expected UUID).');
  }
  await categoryRepository.deleteCategory(id);
  res.json({ deletedId: id });
}
