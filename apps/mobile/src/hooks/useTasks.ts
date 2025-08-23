import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTaskStore } from '../stores/task';
import { TaskApiService } from '../services/task';
import { CreateTaskRequest, UpdateTaskRequest, TaskStatus } from '@monorepo/types';

export const useTasks = (params?: {
  page?: number;
  limit?: number;
  status?: TaskStatus;
}) => {
  const queryClient = useQueryClient();
  const {
    tasks,
    stats,
    addTask,
    updateTask,
    removeTask,
    setStats,
    optimisticAddTask,
    optimisticUpdateTask,
    optimisticRemoveTask,
    revertOptimisticAdd,
    revertOptimisticUpdate,
    revertOptimisticRemove,
  } = useTaskStore();

  // Tasks query
  const tasksQuery = useQuery({
    queryKey: ['tasks', params],
    queryFn: () => TaskApiService.getTasks(params),
    staleTime: 30 * 1000, // 30 seconds
  });

  // Task stats query
  const statsQuery = useQuery({
    queryKey: ['task-stats'],
    queryFn: TaskApiService.getTaskStats,
    staleTime: 60 * 1000, // 1 minute
  });

  // Create task mutation with optimistic updates
  const createTaskMutation = useMutation({
    mutationFn: TaskApiService.createTask,
    onMutate: async (newTask: CreateTaskRequest) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['tasks'] });

      // Optimistic update
      const tempId = `temp-${Date.now()}`;
      optimisticAddTask({
        ...newTask,
        tempId,
        userId: 'current-user-id', // This would come from auth store
      });

      return { tempId };
    },
    onSuccess: (data, variables, context) => {
      // Replace optimistic task with real task
      if (context?.tempId) {
        revertOptimisticAdd(context.tempId);
        addTask(data);
      }
      
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['task-stats'] });
    },
    onError: (error, variables, context) => {
      // Revert optimistic update
      if (context?.tempId) {
        revertOptimisticAdd(context.tempId);
      }
    },
  });

  // Update task mutation with optimistic updates
  const updateTaskMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTaskRequest }) =>
      TaskApiService.updateTask(id, data),
    onMutate: async ({ id, data }) => {
      await queryClient.cancelQueries({ queryKey: ['tasks'] });

      // Store previous task for rollback
      const previousTask = tasks.find(task => task.id === id);
      
      // Optimistic update
      if (previousTask) {
        optimisticUpdateTask(id, {
          ...data,
          updatedAt: new Date().toISOString(),
        });
      }

      return { previousTask };
    },
    onSuccess: (data) => {
      updateTask(data);
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['task-stats'] });
    },
    onError: (error, variables, context) => {
      // Revert optimistic update
      if (context?.previousTask) {
        revertOptimisticUpdate(variables.id, context.previousTask);
      }
    },
  });

  // Delete task mutation with optimistic updates
  const deleteTaskMutation = useMutation({
    mutationFn: TaskApiService.deleteTask,
    onMutate: async (taskId: string) => {
      await queryClient.cancelQueries({ queryKey: ['tasks'] });

      // Store previous task for rollback
      const previousTask = tasks.find(task => task.id === taskId);
      
      // Optimistic update
      if (previousTask) {
        optimisticRemoveTask(taskId);
      }

      return { previousTask };
    },
    onSuccess: (data, taskId) => {
      removeTask(taskId);
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['task-stats'] });
    },
    onError: (error, taskId, context) => {
      // Revert optimistic update
      if (context?.previousTask) {
        revertOptimisticRemove(context.previousTask);
      }
    },
  });

  return {
    // Data
    tasks: tasksQuery.data?.tasks || tasks,
    stats: statsQuery.data || stats,
    
    // Loading states
    isLoading: tasksQuery.isLoading || statsQuery.isLoading,
    isRefreshing: tasksQuery.isFetching,
    
    // Error states
    error: tasksQuery.error || statsQuery.error,
    
    // Actions
    createTask: createTaskMutation.mutateAsync,
    updateTask: (id: string, data: UpdateTaskRequest) =>
      updateTaskMutation.mutateAsync({ id, data }),
    deleteTask: deleteTaskMutation.mutateAsync,
    
    // Mutation states
    isCreating: createTaskMutation.isPending,
    isUpdating: updateTaskMutation.isPending,
    isDeleting: deleteTaskMutation.isPending,
    
    // Refetch
    refetch: () => {
      tasksQuery.refetch();
      statsQuery.refetch();
    },
  };
};