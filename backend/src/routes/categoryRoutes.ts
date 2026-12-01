import { Router } from 'express';
import {
  createCategory,
  deleteCategory,
  listCategories,
  updateCategory,
} from '../controllers/categoryController.js';
import { asyncHandler } from '../middlewares/errorHandler.js';

export const categoryRouter = Router();

categoryRouter.get('/', asyncHandler(listCategories));
categoryRouter.post('/', asyncHandler(createCategory));
categoryRouter.put('/:id', asyncHandler(updateCategory));
categoryRouter.delete('/:id', asyncHandler(deleteCategory));
