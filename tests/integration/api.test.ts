import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app';
import { AuthService } from '../../src/services/auth.service';
import { TodoStatus, TodoPriority } from '../../src/models/todo.model';

describe('API Integration Tests', () => {
  const app = createApp();
  let authToken: string;
  let userId: string;

  beforeAll(async () => {
    // Create a test user and get auth token
    const result = await AuthService.register({
      email: 'integration@example.com',
      password: 'password123',
      name: 'Integration Test User',
    });
    authToken = result.token;
    userId = result.user.id;
  });

  describe('Health Check', () => {
    it('GET /health should return ok status', async () => {
      const response = await request(app).get('/health');

      expect(response.status).toBe(200);
      expect(response.body.status).toBe('ok');
      expect(response.body.timestamp).toBeDefined();
    });
  });

  describe('Auth Endpoints', () => {
    describe('POST /api/auth/register', () => {
      it('should register a new user', async () => {
        const response = await request(app).post('/api/auth/register').send({
          email: 'newuser@example.com',
          password: 'password123',
          name: 'New User',
        });

        expect(response.status).toBe(200);
        expect(response.body.user).toBeDefined();
        expect(response.body.user.email).toBe('newuser@example.com');
        expect(response.body.token).toBeDefined();
      });

      it('should return error for duplicate email', async () => {
        await request(app).post('/api/auth/register').send({
          email: 'duplicate@example.com',
          password: 'password123',
          name: 'Duplicate User',
        });

        const response = await request(app).post('/api/auth/register').send({
          email: 'duplicate@example.com',
          password: 'password123',
          name: 'Duplicate User',
        });

        expect(response.status).toBe(409);
      });
    });

    describe('POST /api/auth/login', () => {
      it('should login with valid credentials', async () => {
        const response = await request(app).post('/api/auth/login').send({
          email: 'integration@example.com',
          password: 'password123',
        });

        expect(response.status).toBe(200);
        expect(response.body.user).toBeDefined();
        expect(response.body.token).toBeDefined();
      });

      it('should return error for invalid credentials', async () => {
        const response = await request(app).post('/api/auth/login').send({
          email: 'integration@example.com',
          password: 'wrongpassword',
        });

        expect(response.status).toBe(401);
      });
    });

    describe('GET /api/auth/me', () => {
      it('should return current user with valid token', async () => {
        const response = await request(app)
          .get('/api/auth/me')
          .set('Authorization', `Bearer ${authToken}`);

        expect(response.status).toBe(200);
        expect(response.body.id).toBe(userId);
        expect(response.body.email).toBe('integration@example.com');
      });

      it('should return error without token', async () => {
        const response = await request(app).get('/api/auth/me');

        expect(response.status).toBe(401);
      });
    });
  });

  describe('Todo Endpoints', () => {
    let todoId: string;

    describe('POST /api/todos', () => {
      it('should create a new todo', async () => {
        const response = await request(app)
          .post('/api/todos')
          .set('Authorization', `Bearer ${authToken}`)
          .send({
            title: 'Integration Test Todo',
            description: 'Test Description',
            status: TodoStatus.PENDING,
            priority: TodoPriority.HIGH,
          });

        expect(response.status).toBe(200);
        expect(response.body.title).toBe('Integration Test Todo');
        expect(response.body.id).toBeDefined();
        todoId = response.body.id;
      });

      it('should return error without authentication', async () => {
        const response = await request(app).post('/api/todos').send({
          title: 'Unauthorized Todo',
          status: TodoStatus.PENDING,
          priority: TodoPriority.MEDIUM,
        });

        expect(response.status).toBe(401);
      });
    });

    describe('GET /api/todos', () => {
      it('should get all todos', async () => {
        const response = await request(app)
          .get('/api/todos')
          .set('Authorization', `Bearer ${authToken}`)
          .query({ page: 1, limit: 10 });

        expect(response.status).toBe(200);
        expect(response.body.todos).toBeDefined();
        expect(Array.isArray(response.body.todos)).toBe(true);
        expect(response.body.pagination).toBeDefined();
      });
    });

    describe('GET /api/todos/{id}', () => {
      it('should get todo by id', async () => {
        const response = await request(app)
          .get(`/api/todos/${todoId}`)
          .set('Authorization', `Bearer ${authToken}`);

        expect(response.status).toBe(200);
        expect(response.body.id).toBe(todoId);
      });

      it('should return 404 for non-existent todo', async () => {
        const response = await request(app)
          .get('/api/todos/00000000-0000-0000-0000-000000000000')
          .set('Authorization', `Bearer ${authToken}`);

        expect(response.status).toBe(404);
      });
    });

    describe('PATCH /api/todos/{id}', () => {
      it('should update todo', async () => {
        const response = await request(app)
          .patch(`/api/todos/${todoId}`)
          .set('Authorization', `Bearer ${authToken}`)
          .send({
            title: 'Updated Todo',
            status: TodoStatus.COMPLETED,
          });

        expect(response.status).toBe(200);
        expect(response.body.title).toBe('Updated Todo');
        expect(response.body.status).toBe(TodoStatus.COMPLETED);
      });
    });

    describe('DELETE /api/todos/{id}', () => {
      it('should delete todo', async () => {
        const response = await request(app)
          .delete(`/api/todos/${todoId}`)
          .set('Authorization', `Bearer ${authToken}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
      });
    });

    describe('GET /api/todos/stats', () => {
      it('should get todo statistics', async () => {
        const response = await request(app)
          .get('/api/todos/stats')
          .set('Authorization', `Bearer ${authToken}`);

        expect(response.status).toBe(200);
        expect(response.body.total).toBeDefined();
        expect(response.body.byStatus).toBeDefined();
        expect(response.body.byPriority).toBeDefined();
      });
    });
  });

  describe('API Documentation', () => {
    it('GET /api/docs should return Swagger UI', async () => {
      const response = await request(app).get('/api/docs');

      expect(response.status).toBe(200);
      expect(response.text).toContain('swagger-ui');
    });

    it('GET /api/openapi.json should return OpenAPI spec', async () => {
      const response = await request(app).get('/api/openapi.json');

      expect(response.status).toBe(200);
      expect(response.body.openapi).toBeDefined();
      expect(response.body.info).toBeDefined();
      expect(response.body.paths).toBeDefined();
    });
  });
});
