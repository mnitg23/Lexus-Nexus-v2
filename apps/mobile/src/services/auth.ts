import { apiService } from './api';
import { RegisterRequest, LoginRequest, AuthResponse, User } from '@monorepo/types';

export class AuthApiService {
  static async register(data: RegisterRequest): Promise<AuthResponse> {
    const response = await apiService.post('/auth/register', data);
    return response.data.data;
  }

  static async login(data: LoginRequest): Promise<AuthResponse> {
    const response = await apiService.post('/auth/login', data);
    return response.data.data;
  }

  static async logout(refreshToken: string): Promise<void> {
    await apiService.post('/auth/logout', { refreshToken });
  }

  static async logoutAll(): Promise<void> {
    await apiService.post('/auth/logout-all');
  }

  static async getProfile(): Promise<User> {
    const response = await apiService.get('/auth/profile');
    return response.data.data;
  }

  static async refreshToken(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    const response = await apiService.post('/auth/refresh', { refreshToken });
    return response.data.data;
  }
}