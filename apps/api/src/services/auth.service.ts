import { User, RefreshToken } from '@prisma/client';
import { RegisterRequest, LoginRequest, AuthResponse } from '@monorepo/types';
import { db } from '../utils/database';
import { PasswordService } from '../utils/password';
import { JwtService } from '../utils/jwt';
import { createError } from '../middleware/error';

export class AuthService {
  static async register(data: RegisterRequest): Promise<AuthResponse> {
    // Check if user already exists
    const existingUser = await db.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      throw createError('User with this email already exists', 409);
    }

    // Validate password strength
    const passwordValidation = PasswordService.validateStrength(data.password);
    if (!passwordValidation.isValid) {
      throw createError(passwordValidation.errors.join(', '), 400);
    }

    // Hash password
    const hashedPassword = await PasswordService.hash(data.password);

    // Create user
    const user = await db.user.create({
      data: {
        email: data.email,
        password: hashedPassword,
        name: data.name,
      },
      select: {
        id: true,
        email: true,
        name: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    // Generate tokens
    const tokens = JwtService.generateTokens({
      userId: user.id,
      email: user.email,
    });

    // Store refresh token
    await this.storeRefreshToken(user.id, tokens.refreshToken);

    return {
      user: {
        ...user,
        createdAt: user.createdAt.toISOString(),
        updatedAt: user.updatedAt.toISOString(),
      },
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }

  static async login(data: LoginRequest): Promise<AuthResponse> {
    // Find user
    const user = await db.user.findUnique({
      where: { email: data.email },
    });

    if (!user) {
      throw createError('Invalid email or password', 401);
    }

    // Verify password
    const isValidPassword = await PasswordService.compare(data.password, user.password);
    if (!isValidPassword) {
      throw createError('Invalid email or password', 401);
    }

    // Generate tokens
    const tokens = JwtService.generateTokens({
      userId: user.id,
      email: user.email,
    });

    // Store refresh token
    await this.storeRefreshToken(user.id, tokens.refreshToken);

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        createdAt: user.createdAt.toISOString(),
        updatedAt: user.updatedAt.toISOString(),
      },
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }

  static async refreshToken(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    try {
      // Verify refresh token
      const payload = JwtService.verifyRefreshToken(refreshToken);

      // Check if refresh token exists in database
      const storedToken = await db.refreshToken.findUnique({
        where: { token: refreshToken },
        include: { user: true },
      });

      if (!storedToken || storedToken.expiresAt < new Date()) {
        throw createError('Invalid or expired refresh token', 401);
      }

      // Generate new tokens
      const tokens = JwtService.generateTokens({
        userId: payload.userId,
        email: payload.email,
      });

      // Remove old refresh token and store new one
      await db.refreshToken.delete({
        where: { token: refreshToken },
      });
      await this.storeRefreshToken(payload.userId, tokens.refreshToken);

      return tokens;
    } catch (error) {
      throw createError('Invalid or expired refresh token', 401);
    }
  }

  static async logout(refreshToken: string): Promise<void> {
    await db.refreshToken.deleteMany({
      where: { token: refreshToken },
    });
  }

  static async logoutAll(userId: string): Promise<void> {
    await db.refreshToken.deleteMany({
      where: { userId },
    });
  }

  private static async storeRefreshToken(userId: string, token: string): Promise<void> {
    const expiresAt = JwtService.getTokenExpiry(token);
    
    await db.refreshToken.create({
      data: {
        token,
        userId,
        expiresAt,
      },
    });
  }

  static async cleanupExpiredTokens(): Promise<void> {
    await db.refreshToken.deleteMany({
      where: {
        expiresAt: {
          lt: new Date(),
        },
      },
    });
  }

  static async getUserProfile(userId: string) {
    const user = await db.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw createError('User not found', 404);
    }

    return {
      ...user,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    };
  }
}