import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, RegisterRequest, LoginRequest } from '@monorepo/types';
import { AuthApiService } from '../services/auth';
import { apiService } from '../services/api';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
  logoutAll: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  clearError: () => void;
  checkAuthStatus: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (data: LoginRequest) => {
        try {
          set({ isLoading: true, error: null });
          
          const authResponse = await AuthApiService.login(data);
          
          // Save tokens
          await apiService.saveTokens(authResponse.accessToken, authResponse.refreshToken);
          
          set({
            user: authResponse.user,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || 'Login failed';
          set({
            isLoading: false,
            error: errorMessage,
            isAuthenticated: false,
            user: null,
          });
          throw error;
        }
      },

      register: async (data: RegisterRequest) => {
        try {
          set({ isLoading: true, error: null });
          
          const authResponse = await AuthApiService.register(data);
          
          // Save tokens
          await apiService.saveTokens(authResponse.accessToken, authResponse.refreshToken);
          
          set({
            user: authResponse.user,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || 'Registration failed';
          set({
            isLoading: false,
            error: errorMessage,
            isAuthenticated: false,
            user: null,
          });
          throw error;
        }
      },

      logout: async () => {
        try {
          const { refreshToken } = await apiService.getTokens();
          if (refreshToken) {
            await AuthApiService.logout(refreshToken);
          }
        } catch (error) {
          console.warn('Logout API call failed:', error);
        } finally {
          // Clear tokens and state regardless of API call result
          await apiService.clearTokens();
          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,
          });
        }
      },

      logoutAll: async () => {
        try {
          await AuthApiService.logoutAll();
        } catch (error) {
          console.warn('Logout all API call failed:', error);
        } finally {
          // Clear tokens and state regardless of API call result
          await apiService.clearTokens();
          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,
          });
        }
      },

      refreshProfile: async () => {
        try {
          set({ isLoading: true });
          const user = await AuthApiService.getProfile();
          set({ user, isLoading: false });
        } catch (error: any) {
          console.error('Failed to refresh profile:', error);
          set({ isLoading: false });
        }
      },

      clearError: () => set({ error: null }),

      checkAuthStatus: async () => {
        try {
          const { accessToken } = await apiService.getTokens();
          if (accessToken) {
            // Try to get user profile to verify token
            const user = await AuthApiService.getProfile();
            set({
              user,
              isAuthenticated: true,
              isLoading: false,
            });
          } else {
            set({
              user: null,
              isAuthenticated: false,
              isLoading: false,
            });
          }
        } catch (error) {
          // Token is invalid, clear everything
          await apiService.clearTokens();
          set({
            user: null,
            isAuthenticated: false,
            isLoading: false,
          });
        }
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);