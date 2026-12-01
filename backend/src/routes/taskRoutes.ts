import { Router } from 'express';
import {
  createTask,
  deleteTask,
  getTaskById,
  getTaskStats,
  listTasks,
  updateTask,
  updateTaskStatus,
} from '../controllers/taskController.js';
import { asyncHandler } from '../middlewares/errorHandler.js';

export const taskRouter = Router();

taskRouter.get('/', asyncHandler(listTasks));
taskRouter.get('/stats', asyncHandler(getTaskStats));
taskRouter.get('/:id', asyncHandler(getTaskById));
taskRouter.post('/', asyncHandler(createTask));
taskRouter.put('/:id', asyncHandler(updateTask));
taskRouter.patch('/:id', asyncHandler(updateTask));
taskRouter.patch('/:id/status', asyncHandler(updateTaskStatus));
taskRouter.delete('/:id', asyncHandler(deleteTask));
