import { Task, TaskStatus as PrismaTaskStatus } from '@prisma/client';
import { CreateTaskRequest, UpdateTaskRequest, TasksResponse, TaskStatus } from '@monorepo/types';
import { db } from '../utils/database';
import { createError } from '../middleware/error';

export class TaskService {
  static async createTask(userId: string, data: CreateTaskRequest): Promise<Task> {
    const task = await db.task.create({
      data: {
        title: data.title,
        description: data.description || null,
        status: this.mapTaskStatusToPrisma(data.status || 'pending'),
        userId,
      },
    });

    return this.mapTaskFromPrisma(task);
  }

  static async getTasks(
    userId: string,
    page: number = 1,
    limit: number = 10,
    status?: TaskStatus
  ): Promise<TasksResponse> {
    const skip = (page - 1) * limit;
    
    const where = {
      userId,
      ...(status && { status: this.mapTaskStatusToPrisma(status) }),
    };

    const [tasks, total] = await Promise.all([
      db.task.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      db.task.count({ where }),
    ]);

    return {
      tasks: tasks.map(this.mapTaskFromPrisma),
      total,
      page,
      limit,
    };
  }

  static async getTaskById(userId: string, taskId: string): Promise<Task> {
    const task = await db.task.findFirst({
      where: {
        id: taskId,
        userId,
      },
    });

    if (!task) {
      throw createError('Task not found', 404);
    }

    return this.mapTaskFromPrisma(task);
  }

  static async updateTask(
    userId: string,
    taskId: string,
    data: UpdateTaskRequest
  ): Promise<Task> {
    // Check if task exists and belongs to user
    const existingTask = await db.task.findFirst({
      where: {
        id: taskId,
        userId,
      },
    });

    if (!existingTask) {
      throw createError('Task not found', 404);
    }

    const updatedTask = await db.task.update({
      where: { id: taskId },
      data: {
        ...(data.title && { title: data.title }),
        ...(data.description !== undefined && { description: data.description || null }),
        ...(data.status && { status: this.mapTaskStatusToPrisma(data.status) }),
      },
    });

    return this.mapTaskFromPrisma(updatedTask);
  }

  static async deleteTask(userId: string, taskId: string): Promise<void> {
    // Check if task exists and belongs to user
    const existingTask = await db.task.findFirst({
      where: {
        id: taskId,
        userId,
      },
    });

    if (!existingTask) {
      throw createError('Task not found', 404);
    }

    await db.task.delete({
      where: { id: taskId },
    });
  }

  static async getTaskStats(userId: string): Promise<{
    total: number;
    pending: number;
    in_progress: number;
    completed: number;
  }> {
    const [total, pending, inProgress, completed] = await Promise.all([
      db.task.count({ where: { userId } }),
      db.task.count({ where: { userId, status: 'PENDING' } }),
      db.task.count({ where: { userId, status: 'IN_PROGRESS' } }),
      db.task.count({ where: { userId, status: 'COMPLETED' } }),
    ]);

    return {
      total,
      pending,
      in_progress: inProgress,
      completed,
    };
  }

  // Helper methods for mapping between Prisma and API types
  private static mapTaskStatusToPrisma(status: TaskStatus): PrismaTaskStatus {
    const statusMap: Record<TaskStatus, PrismaTaskStatus> = {
      pending: 'PENDING',
      in_progress: 'IN_PROGRESS',
      completed: 'COMPLETED',
    };
    return statusMap[status];
  }

  private static mapTaskStatusFromPrisma(status: PrismaTaskStatus): TaskStatus {
    const statusMap: Record<PrismaTaskStatus, TaskStatus> = {
      PENDING: 'pending',
      IN_PROGRESS: 'in_progress',
      COMPLETED: 'completed',
    };
    return statusMap[status];
  }

  private static mapTaskFromPrisma(task: Task): Task {
    return {
      id: task.id,
      title: task.title,
      description: task.description,
      status: this.mapTaskStatusFromPrisma(task.status),
      userId: task.userId,
      createdAt: task.createdAt.toISOString(),
      updatedAt: task.updatedAt.toISOString(),
    } as Task;
  }
}