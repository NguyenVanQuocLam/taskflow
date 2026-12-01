import { Router } from 'express';
import { login, logout, register } from '../controllers/authController.js';
import { getHealth } from '../controllers/healthController.js';
import { getBootstrap, updateSettings } from '../controllers/workspaceController.js';
import { asyncHandler } from '../middlewares/errorHandler.js';
import { categoryRouter } from './categoryRoutes.js';
import { taskRouter } from './taskRoutes.js';

export const apiRouter = Router();

apiRouter.get('/health', asyncHandler(getHealth));
apiRouter.get('/bootstrap', asyncHandler(getBootstrap));
apiRouter.patch('/settings', asyncHandler(updateSettings));

apiRouter.post('/auth/login', asyncHandler(login));
apiRouter.post('/auth/register', asyncHandler(register));
apiRouter.post('/auth/logout', asyncHandler(logout));

apiRouter.use('/tasks', taskRouter);
apiRouter.use('/categories', categoryRouter);
