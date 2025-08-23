import { create } from 'zustand';
import { Task, TaskStatus } from '@monorepo/types';

interface TaskState {
  tasks: Task[];
  stats: {
    total: number;
    pending: number;
    in_progress: number;
    completed: number;
  } | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  setTasks: (tasks: Task[]) => void;
  addTask: (task: Task) => void;
  updateTask: (task: Task) => void;
  removeTask: (taskId: string) => void;
  setStats: (stats: { total: number; pending: number; in_progress: number; completed: number }) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;
  
  // Optimistic updates
  optimisticUpdateTask: (taskId: string, updates: Partial<Task>) => void;
  optimisticAddTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'> & { tempId: string }) => void;
  optimisticRemoveTask: (taskId: string) => void;
  revertOptimisticUpdate: (taskId: string, originalTask: Task) => void;
  revertOptimisticAdd: (tempId: string) => void;
  revertOptimisticRemove: (task: Task) => void;
}

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: [],
  stats: null,
  isLoading: false,
  error: null,

  setTasks: (tasks: Task[]) => set({ tasks }),

  addTask: (task: Task) => 
    set((state) => ({
      tasks: [task, ...state.tasks],
      stats: state.stats ? {
        ...state.stats,
        total: state.stats.total + 1,
        [task.status]: state.stats[task.status] + 1,
      } : null,
    })),

  updateTask: (updatedTask: Task) =>
    set((state) => {
      const oldTask = state.tasks.find(t => t.id === updatedTask.id);
      const tasks = state.tasks.map(task =>
        task.id === updatedTask.id ? updatedTask : task
      );
      
      let stats = state.stats;
      if (stats && oldTask && oldTask.status !== updatedTask.status) {
        stats = {
          ...stats,
          [oldTask.status]: stats[oldTask.status] - 1,
          [updatedTask.status]: stats[updatedTask.status] + 1,
        };
      }
      
      return { tasks, stats };
    }),

  removeTask: (taskId: string) =>
    set((state) => {
      const taskToRemove = state.tasks.find(t => t.id === taskId);
      const tasks = state.tasks.filter(task => task.id !== taskId);
      
      let stats = state.stats;
      if (stats && taskToRemove) {
        stats = {
          ...stats,
          total: stats.total - 1,
          [taskToRemove.status]: stats[taskToRemove.status] - 1,
        };
      }
      
      return { tasks, stats };
    }),

  setStats: (stats) => set({ stats }),

  setLoading: (isLoading: boolean) => set({ isLoading }),

  setError: (error: string | null) => set({ error }),

  clearError: () => set({ error: null }),

  // Optimistic updates
  optimisticUpdateTask: (taskId: string, updates: Partial<Task>) =>
    set((state) => ({
      tasks: state.tasks.map(task =>
        task.id === taskId ? { ...task, ...updates } : task
      ),
    })),

  optimisticAddTask: (newTask) =>
    set((state) => ({
      tasks: [{
        ...newTask,
        id: newTask.tempId, // Use tempId until real ID comes from server
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      } as Task, ...state.tasks],
    })),

  optimisticRemoveTask: (taskId: string) =>
    set((state) => ({
      tasks: state.tasks.filter(task => task.id !== taskId),
    })),

  revertOptimisticUpdate: (taskId: string, originalTask: Task) =>
    set((state) => ({
      tasks: state.tasks.map(task =>
        task.id === taskId ? originalTask : task
      ),
    })),

  revertOptimisticAdd: (tempId: string) =>
    set((state) => ({
      tasks: state.tasks.filter(task => task.id !== tempId),
    })),

  revertOptimisticRemove: (task: Task) =>
    set((state) => ({
      tasks: [task, ...state.tasks],
    })),
}));