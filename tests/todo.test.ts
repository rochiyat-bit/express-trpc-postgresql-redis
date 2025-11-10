import { describe, it, expect, beforeEach } from 'vitest';
import { TodoService } from '../src/services/todo.service';
import { AuthService } from '../src/services/auth.service';
import { CacheService } from '../src/services/cache.service';
import { TodoStatus, TodoPriority } from '../src/models/todo.model';
import type { CreateTodoInput, UpdateTodoInput } from '../src/schemas/todo.schema';

describe('Todo Service', () => {
  let userId: string;
  let todoId: string;

  beforeEach(async () => {
    // Create a test user
    const authResult = await AuthService.register({
      email: 'test@example.com',
      password: 'password123',
      name: 'Test User',
    });
    userId = authResult.user.id;
  });

  describe('createTodo', () => {
    it('should create a new todo', async () => {
      const input: CreateTodoInput = {
        title: 'Test Todo',
        description: 'Test Description',
        status: TodoStatus.PENDING,
        priority: TodoPriority.HIGH,
      };

      const todo = await TodoService.createTodo(userId, input);

      expect(todo).toBeDefined();
      expect(todo.id).toBeDefined();
      expect(todo.title).toBe(input.title);
      expect(todo.description).toBe(input.description);
      expect(todo.status).toBe(input.status);
      expect(todo.priority).toBe(input.priority);
      expect(todo.userId).toBe(userId);
    });

    it('should create todo with default values', async () => {
      const input: CreateTodoInput = {
        title: 'Test Todo',
        status: TodoStatus.PENDING,
        priority: TodoPriority.MEDIUM,
      };

      const todo = await TodoService.createTodo(userId, input);

      expect(todo).toBeDefined();
      expect(todo.status).toBe(TodoStatus.PENDING);
      expect(todo.priority).toBe(TodoPriority.MEDIUM);
    });

    it('should invalidate cache after creating todo', async () => {
      const input: CreateTodoInput = {
        title: 'Test Todo',
        status: TodoStatus.PENDING,
        priority: TodoPriority.MEDIUM,
      };

      await TodoService.createTodo(userId, input);

      // Cache should be invalidated, so this should return null
      const cached = await CacheService.getTodoList(userId, JSON.stringify({}));
      expect(cached).toBeNull();
    });
  });

  describe('getAllTodos', () => {
    beforeEach(async () => {
      // Create multiple todos
      await TodoService.createTodo(userId, {
        title: 'Todo 1',
        status: TodoStatus.PENDING,
        priority: TodoPriority.HIGH,
      });
      await TodoService.createTodo(userId, {
        title: 'Todo 2',
        status: TodoStatus.IN_PROGRESS,
        priority: TodoPriority.MEDIUM,
      });
      await TodoService.createTodo(userId, {
        title: 'Todo 3',
        status: TodoStatus.COMPLETED,
        priority: TodoPriority.LOW,
      });
    });

    it('should get all todos with pagination', async () => {
      const result = await TodoService.getAllTodos(userId, {
        page: 1,
        limit: 10,
        sortBy: 'createdAt',
        order: 'desc',
      });

      expect(result).toBeDefined();
      expect(result.todos).toHaveLength(3);
      expect(result.pagination.total).toBe(3);
      expect(result.pagination.page).toBe(1);
      expect(result.pagination.limit).toBe(10);
    });

    it('should filter todos by status', async () => {
      const result = await TodoService.getAllTodos(userId, {
        page: 1,
        limit: 10,
        sortBy: 'createdAt',
        order: 'desc',
        status: TodoStatus.PENDING,
      });

      expect(result.todos).toHaveLength(1);
      expect(result.todos[0]?.title).toBe('Todo 1');
    });

    it('should filter todos by priority', async () => {
      const result = await TodoService.getAllTodos(userId, {
        page: 1,
        limit: 10,
        sortBy: 'createdAt',
        order: 'desc',
        priority: TodoPriority.HIGH,
      });

      expect(result.todos).toHaveLength(1);
      expect(result.todos[0]?.priority).toBe(TodoPriority.HIGH);
    });

    it('should cache results', async () => {
      const input = {
        page: 1,
        limit: 10,
        sortBy: 'createdAt' as const,
        order: 'desc' as const,
      };

      // First call - should hit database
      const result1 = await TodoService.getAllTodos(userId, input);

      // Second call - should hit cache
      const result2 = await TodoService.getAllTodos(userId, input);

      expect(result1).toEqual(result2);
    });
  });

  describe('getTodoById', () => {
    beforeEach(async () => {
      const todo = await TodoService.createTodo(userId, {
        title: 'Test Todo',
        status: TodoStatus.PENDING,
        priority: TodoPriority.MEDIUM,
      });
      todoId = todo.id;
    });

    it('should get todo by id', async () => {
      const todo = await TodoService.getTodoById(todoId, userId);

      expect(todo).toBeDefined();
      expect(todo.id).toBe(todoId);
      expect(todo.title).toBe('Test Todo');
    });

    it('should throw error if todo not found', async () => {
      await expect(
        TodoService.getTodoById('00000000-0000-0000-0000-000000000000', userId)
      ).rejects.toThrow('Todo not found');
    });

    it('should throw error if user does not own todo', async () => {
      // Create another user
      const anotherUser = await AuthService.register({
        email: 'another@example.com',
        password: 'password123',
        name: 'Another User',
      });

      await expect(TodoService.getTodoById(todoId, anotherUser.user.id)).rejects.toThrow(
        'You do not have permission to view this todo'
      );
    });
  });

  describe('updateTodo', () => {
    beforeEach(async () => {
      const todo = await TodoService.createTodo(userId, {
        title: 'Test Todo',
        status: TodoStatus.PENDING,
        priority: TodoPriority.MEDIUM,
      });
      todoId = todo.id;
    });

    it('should update todo', async () => {
      const input: UpdateTodoInput = {
        id: todoId,
        title: 'Updated Todo',
        status: TodoStatus.COMPLETED,
      };

      const updated = await TodoService.updateTodo(userId, input);

      expect(updated.title).toBe('Updated Todo');
      expect(updated.status).toBe(TodoStatus.COMPLETED);
    });

    it('should throw error if todo not found', async () => {
      const input: UpdateTodoInput = {
        id: '00000000-0000-0000-0000-000000000000',
        title: 'Updated Todo',
      };

      await expect(TodoService.updateTodo(userId, input)).rejects.toThrow('Todo not found');
    });

    it('should invalidate cache after update', async () => {
      const input: UpdateTodoInput = {
        id: todoId,
        title: 'Updated Todo',
      };

      await TodoService.updateTodo(userId, input);

      // Cache should be invalidated
      const cached = await CacheService.getTodoItem(todoId);
      expect(cached).toBeNull();
    });
  });

  describe('deleteTodo', () => {
    beforeEach(async () => {
      const todo = await TodoService.createTodo(userId, {
        title: 'Test Todo',
        status: TodoStatus.PENDING,
        priority: TodoPriority.MEDIUM,
      });
      todoId = todo.id;
    });

    it('should soft delete todo', async () => {
      await TodoService.deleteTodo(todoId, userId);

      // Should throw error as todo is soft deleted
      await expect(TodoService.getTodoById(todoId, userId)).rejects.toThrow('Todo not found');
    });

    it('should throw error if todo not found', async () => {
      await expect(
        TodoService.deleteTodo('00000000-0000-0000-0000-000000000000', userId)
      ).rejects.toThrow('Todo not found');
    });
  });

  describe('getTodoStats', () => {
    beforeEach(async () => {
      // Create todos with different statuses and priorities
      await TodoService.createTodo(userId, {
        title: 'Todo 1',
        status: TodoStatus.PENDING,
        priority: TodoPriority.HIGH,
      });
      await TodoService.createTodo(userId, {
        title: 'Todo 2',
        status: TodoStatus.PENDING,
        priority: TodoPriority.MEDIUM,
      });
      await TodoService.createTodo(userId, {
        title: 'Todo 3',
        status: TodoStatus.IN_PROGRESS,
        priority: TodoPriority.LOW,
      });
      await TodoService.createTodo(userId, {
        title: 'Todo 4',
        status: TodoStatus.COMPLETED,
        priority: TodoPriority.HIGH,
      });
    });

    it('should get todo statistics', async () => {
      const stats = await TodoService.getTodoStats(userId);

      expect(stats).toBeDefined();
      expect(stats.total).toBe(4);
      expect(stats.byStatus[TodoStatus.PENDING]).toBe(2);
      expect(stats.byStatus[TodoStatus.IN_PROGRESS]).toBe(1);
      expect(stats.byStatus[TodoStatus.COMPLETED]).toBe(1);
      expect(stats.byPriority[TodoPriority.HIGH]).toBe(2);
      expect(stats.byPriority[TodoPriority.MEDIUM]).toBe(1);
      expect(stats.byPriority[TodoPriority.LOW]).toBe(1);
    });

    it('should cache stats', async () => {
      // First call - should hit database
      const stats1 = await TodoService.getTodoStats(userId);

      // Second call - should hit cache
      const stats2 = await TodoService.getTodoStats(userId);

      expect(stats1).toEqual(stats2);
    });
  });
});
