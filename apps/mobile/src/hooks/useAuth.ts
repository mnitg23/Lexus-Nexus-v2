import { useMutation, useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../stores/auth';
import { AuthApiService } from '../services/auth';
import { LoginRequest, RegisterRequest } from '@monorepo/types';

export const useAuth = () => {
  const {
    user,
    isAuthenticated,
    isLoading: storeLoading,
    error,
    login: storeLogin,
    register: storeRegister,
    logout: storeLogout,
    logoutAll: storeLogoutAll,
    refreshProfile,
    clearError,
    checkAuthStatus,
  } = useAuthStore();

  // Login mutation
  const loginMutation = useMutation({
    mutationFn: (data: LoginRequest) => storeLogin(data),
    onSuccess: () => {
      clearError();
    },
  });

  // Register mutation
  const registerMutation = useMutation({
    mutationFn: (data: RegisterRequest) => storeRegister(data),
    onSuccess: () => {
      clearError();
    },
  });

  // Logout mutation
  const logoutMutation = useMutation({
    mutationFn: () => storeLogout(),
  });

  // Logout all mutation
  const logoutAllMutation = useMutation({
    mutationFn: () => storeLogoutAll(),
  });

  // Profile query
  const profileQuery = useQuery({
    queryKey: ['profile'],
    queryFn: AuthApiService.getProfile,
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: false,
  });

  // Check auth status on app start
  const authStatusQuery = useQuery({
    queryKey: ['auth-status'],
    queryFn: checkAuthStatus,
    staleTime: Infinity,
    retry: false,
  });

  return {
    // State
    user,
    isAuthenticated,
    isLoading: storeLoading || loginMutation.isPending || registerMutation.isPending,
    error: error || loginMutation.error?.message || registerMutation.error?.message,

    // Actions
    login: loginMutation.mutateAsync,
    register: registerMutation.mutateAsync,
    logout: logoutMutation.mutateAsync,
    logoutAll: logoutAllMutation.mutateAsync,
    refreshProfile,
    clearError,

    // Mutation states
    isLoginPending: loginMutation.isPending,
    isRegisterPending: registerMutation.isPending,
    isLogoutPending: logoutMutation.isPending,

    // Profile data
    profileData: profileQuery.data,
    isProfileLoading: profileQuery.isLoading,
    profileError: profileQuery.error,
  };
};