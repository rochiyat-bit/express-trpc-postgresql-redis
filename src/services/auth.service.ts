import jwt from 'jsonwebtoken';
import User from '../models/user.model';
import { CacheService } from './cache.service';
import { logger } from '../utils/logger';
import { env } from '../config/env';
import { assert, UnauthorizedError, ConflictError } from '../utils/error-handler';
import type { RegisterInput, LoginInput } from '../schemas/auth.schema';

/**
 * JWT payload interface
 */
export interface JWTPayload {
  userId: string;
  email: string;
}

/**
 * Auth response interface
 */
export interface AuthResponse {
  user: Omit<User, 'password'>;
  token: string;
}

/**
 * Auth service class
 */
export class AuthService {
  /**
   * Register new user
   */
  static async register(input: RegisterInput): Promise<AuthResponse> {
    try {
      // Check if user already exists
      const existingUser = await User.findOne({
        where: { email: input.email },
      });

      if (existingUser) {
        throw new ConflictError('User with this email already exists');
      }

      // Create user (password will be hashed automatically)
      const user = await User.create(input);

      // Generate JWT token
      const token = this.generateToken({
        userId: user.id,
        email: user.email,
      });

      // Cache user
      await CacheService.setUser(user.id, user.toJSON());

      logger.info(`User registered: ${user.email}`);

      return {
        user: user.toJSON(),
        token,
      };
    } catch (error) {
      logger.error('Error registering user:', error);
      throw error;
    }
  }

  /**
   * Login user
   */
  static async login(input: LoginInput): Promise<AuthResponse> {
    try {
      // Find user by email
      const user = await User.findOne({
        where: { email: input.email },
      });

      if (!user) {
        throw new UnauthorizedError('Invalid email or password');
      }

      // Verify password
      const isPasswordValid = await user.comparePassword(input.password);
      if (!isPasswordValid) {
        throw new UnauthorizedError('Invalid email or password');
      }

      // Generate JWT token
      const token = this.generateToken({
        userId: user.id,
        email: user.email,
      });

      // Cache user
      await CacheService.setUser(user.id, user.toJSON());

      logger.info(`User logged in: ${user.email}`);

      return {
        user: user.toJSON(),
        token,
      };
    } catch (error) {
      logger.error('Error logging in user:', error);
      throw error;
    }
  }

  /**
   * Get current user
   */
  static async getCurrentUser(userId: string): Promise<Omit<User, 'password'>> {
    try {
      // Try to get from cache
      const cached = await CacheService.getUser<Omit<User, 'password'>>(userId);
      if (cached) {
        return cached;
      }

      // Get from database
      const user = await User.findByPk(userId);
      assert.exists(user, 'User not found');

      const userJson = user.toJSON();

      // Cache user
      await CacheService.setUser(userId, userJson);

      return userJson;
    } catch (error) {
      logger.error(`Error getting user ${userId}:`, error);
      throw error;
    }
  }

  /**
   * Verify JWT token
   */
  static verifyToken(token: string): JWTPayload {
    try {
      const decoded = jwt.verify(token, env.JWT_SECRET) as JWTPayload;
      return decoded;
    } catch (error) {
      logger.error('Error verifying token:', error);
      throw new UnauthorizedError('Invalid or expired token');
    }
  }

  /**
   * Generate JWT token
   */
  private static generateToken(payload: JWTPayload): string {
    return jwt.sign(payload, env.JWT_SECRET, {
      expiresIn: env.JWT_EXPIRES_IN,
    });
  }
}
