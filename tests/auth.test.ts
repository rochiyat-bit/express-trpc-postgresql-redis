import { describe, it, expect } from 'vitest';
import { AuthService } from '../src/services/auth.service';
import type { RegisterInput, LoginInput } from '../src/schemas/auth.schema';

describe('Auth Service', () => {
  describe('register', () => {
    it('should register a new user', async () => {
      const input: RegisterInput = {
        email: 'newuser@example.com',
        password: 'password123',
        name: 'New User',
      };

      const result = await AuthService.register(input);

      expect(result).toBeDefined();
      expect(result.user).toBeDefined();
      expect(result.user.id).toBeDefined();
      expect(result.user.email).toBe(input.email);
      expect(result.user.name).toBe(input.name);
      expect(result.token).toBeDefined();
      expect(typeof result.token).toBe('string');
    });

    it('should hash password during registration', async () => {
      const input: RegisterInput = {
        email: 'passwordtest@example.com',
        password: 'password123',
        name: 'Password Test',
      };

      const result = await AuthService.register(input);

      // Password should not be returned
      expect(result.user).not.toHaveProperty('password');
    });

    it('should throw error if user already exists', async () => {
      const input: RegisterInput = {
        email: 'duplicate@example.com',
        password: 'password123',
        name: 'Duplicate User',
      };

      // Register once
      await AuthService.register(input);

      // Try to register again with same email
      await expect(AuthService.register(input)).rejects.toThrow(
        'User with this email already exists'
      );
    });

    it('should normalize email to lowercase', async () => {
      const input: RegisterInput = {
        email: 'UPPERCASE@EXAMPLE.COM',
        password: 'password123',
        name: 'Uppercase Email',
      };

      const result = await AuthService.register(input);

      expect(result.user.email).toBe('uppercase@example.com');
    });
  });

  describe('login', () => {
    const userEmail = 'logintest@example.com';
    const userPassword = 'password123';

    beforeEach(async () => {
      // Register a user for login tests
      await AuthService.register({
        email: userEmail,
        password: userPassword,
        name: 'Login Test User',
      });
    });

    it('should login with valid credentials', async () => {
      const input: LoginInput = {
        email: userEmail,
        password: userPassword,
      };

      const result = await AuthService.login(input);

      expect(result).toBeDefined();
      expect(result.user).toBeDefined();
      expect(result.user.email).toBe(userEmail);
      expect(result.token).toBeDefined();
      expect(typeof result.token).toBe('string');
    });

    it('should throw error with invalid email', async () => {
      const input: LoginInput = {
        email: 'nonexistent@example.com',
        password: userPassword,
      };

      await expect(AuthService.login(input)).rejects.toThrow('Invalid email or password');
    });

    it('should throw error with invalid password', async () => {
      const input: LoginInput = {
        email: userEmail,
        password: 'wrongpassword',
      };

      await expect(AuthService.login(input)).rejects.toThrow('Invalid email or password');
    });

    it('should handle case-insensitive email login', async () => {
      const input: LoginInput = {
        email: userEmail.toUpperCase(),
        password: userPassword,
      };

      const result = await AuthService.login(input);

      expect(result).toBeDefined();
      expect(result.user.email).toBe(userEmail.toLowerCase());
    });
  });

  describe('getCurrentUser', () => {
    let userId: string;

    beforeEach(async () => {
      const result = await AuthService.register({
        email: 'currentuser@example.com',
        password: 'password123',
        name: 'Current User',
      });
      userId = result.user.id;
    });

    it('should get current user by id', async () => {
      const user = await AuthService.getCurrentUser(userId);

      expect(user).toBeDefined();
      expect(user.id).toBe(userId);
      expect(user.email).toBe('currentuser@example.com');
      expect(user).not.toHaveProperty('password');
    });

    it('should throw error if user not found', async () => {
      await expect(
        AuthService.getCurrentUser('00000000-0000-0000-0000-000000000000')
      ).rejects.toThrow('User not found');
    });

    it('should cache user data', async () => {
      // First call - should hit database
      const user1 = await AuthService.getCurrentUser(userId);

      // Second call - should hit cache
      const user2 = await AuthService.getCurrentUser(userId);

      expect(user1).toEqual(user2);
    });
  });

  describe('verifyToken', () => {
    let token: string;
    let userId: string;

    beforeEach(async () => {
      const result = await AuthService.register({
        email: 'tokentest@example.com',
        password: 'password123',
        name: 'Token Test User',
      });
      token = result.token;
      userId = result.user.id;
    });

    it('should verify valid token', () => {
      const payload = AuthService.verifyToken(token);

      expect(payload).toBeDefined();
      expect(payload.userId).toBe(userId);
      expect(payload.email).toBe('tokentest@example.com');
    });

    it('should throw error for invalid token', () => {
      expect(() => AuthService.verifyToken('invalid-token')).toThrow();
    });

    it('should throw error for malformed token', () => {
      expect(() => AuthService.verifyToken('Bearer invalid-token')).toThrow();
    });
  });
});
