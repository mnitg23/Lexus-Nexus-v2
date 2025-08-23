import { Router } from 'express';
import { TaskController } from '../controllers/task.controller';
import { validate, validateQuery } from '../middleware/validation';
import { authenticate } from '../middleware/auth';
import { CreateTaskRequestSchema, UpdateTaskRequestSchema, PaginationSchema } from '@monorepo/types';
import { z } from 'zod';

const router = Router();

// Query schema for task filtering and pagination
const TaskQuerySchema = PaginationSchema.extend({
  status: z.enum(['pending', 'in_progress', 'completed']).optional(),
});

// All task routes require authentication
router.use(authenticate);

// Task CRUD routes
router.post('/', validate(CreateTaskRequestSchema), TaskController.createTask);
router.get('/', validateQuery(TaskQuerySchema), TaskController.getTasks);
router.get('/stats', TaskController.getTaskStats);
router.get('/:id', TaskController.getTask);
router.put('/:id', validate(UpdateTaskRequestSchema), TaskController.updateTask);
router.delete('/:id', TaskController.deleteTask);

export default router;