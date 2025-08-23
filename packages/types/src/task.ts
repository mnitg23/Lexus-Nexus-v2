import { z } from 'zod';

// Task status enum
export const TaskStatusSchema = z.enum(['pending', 'in_progress', 'completed']);

// Task DTOs
export const CreateTaskRequestSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title must be less than 200 characters'),
  description: z.string().optional(),
  status: TaskStatusSchema.default('pending'),
});

export const UpdateTaskRequestSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200, 'Title must be less than 200 characters').optional(),
  description: z.string().optional(),
  status: TaskStatusSchema.optional(),
});

export const TaskSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().nullable(),
  status: TaskStatusSchema,
  userId: z.string(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export const TasksResponseSchema = z.object({
  tasks: z.array(TaskSchema),
  total: z.number(),
  page: z.number(),
  limit: z.number(),
});

// Type exports
export type TaskStatus = z.infer<typeof TaskStatusSchema>;
export type CreateTaskRequest = z.infer<typeof CreateTaskRequestSchema>;
export type UpdateTaskRequest = z.infer<typeof UpdateTaskRequestSchema>;
export type Task = z.infer<typeof TaskSchema>;
export type TasksResponse = z.infer<typeof TasksResponseSchema>;