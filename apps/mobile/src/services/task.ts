import { apiService } from './api';
import { CreateTaskRequest, UpdateTaskRequest, Task, TasksResponse, TaskStatus } from '@monorepo/types';

export class TaskApiService {
  static async createTask(data: CreateTaskRequest): Promise<Task> {
    const response = await apiService.post('/tasks', data);
    return response.data.data;
  }

  static async getTasks(params?: {
    page?: number;
    limit?: number;
    status?: TaskStatus;
  }): Promise<TasksResponse> {
    const response = await apiService.get('/tasks', { params });
    return response.data.data;
  }

  static async getTask(id: string): Promise<Task> {
    const response = await apiService.get(`/tasks/${id}`);
    return response.data.data;
  }

  static async updateTask(id: string, data: UpdateTaskRequest): Promise<Task> {
    const response = await apiService.put(`/tasks/${id}`, data);
    return response.data.data;
  }

  static async deleteTask(id: string): Promise<void> {
    await apiService.delete(`/tasks/${id}`);
  }

  static async getTaskStats(): Promise<{
    total: number;
    pending: number;
    in_progress: number;
    completed: number;
  }> {
    const response = await apiService.get('/tasks/stats');
    return response.data.data;
  }
}