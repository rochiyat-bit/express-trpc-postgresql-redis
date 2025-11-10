import { Op } from 'sequelize';
import Todo, { TodoStatus, TodoPriority } from '../models/todo.model';
import { CacheService } from './cache.service';
import { logger } from '../utils/logger';
import { assert, NotFoundError } from '../utils/error-handler';
import type {
  CreateTodoInput,
  UpdateTodoInput,
  GetAllTodosInput,
  TodoFilters,
} from '../schemas/todo.schema';

/**
 * Todo list response interface
 */
export interface TodoListResponse {
  todos: Todo[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasMore: boolean;
  };
}

/**
 * Todo stats response interface
 */
export interface TodoStatsResponse {
  total: number;
  byStatus: {
    [key in TodoStatus]: number;
  };
  byPriority: {
    [key in TodoPriority]: number;
  };
  overdue: number;
  dueToday: number;
  dueThisWeek: number;
}

/**
 * Todo service class
 */
export class TodoService {
  /**
   * Get all todos with pagination and filters
   */
  static async getAllTodos(userId: string, input: GetAllTodosInput): Promise<TodoListResponse> {
    try {
      const { page, limit, sortBy, order, ...filters } = input;

      // Generate cache key from filters
      const cacheKey = JSON.stringify({ page, limit, sortBy, order, ...filters });

      // Try to get from cache
      const cached = await CacheService.getTodoList<TodoListResponse>(userId, cacheKey);
      if (cached) {
        return cached;
      }

      // Build where clause
      const where = this.buildWhereClause(userId, filters);

      // Calculate offset
      const offset = (page - 1) * limit;

      // Query database
      const { rows: todos, count: total } = await Todo.findAndCountAll({
        where,
        limit,
        offset,
        order: [[sortBy, order.toUpperCase()]],
      });

      // Calculate pagination metadata
      const totalPages = Math.ceil(total / limit);
      const hasMore = page < totalPages;

      const response: TodoListResponse = {
        todos,
        pagination: {
          page,
          limit,
          total,
          totalPages,
          hasMore,
        },
      };

      // Cache the response
      await CacheService.setTodoList(userId, cacheKey, response);

      logger.info(`Retrieved ${todos.length} todos for user ${userId}`);
      return response;
    } catch (error) {
      logger.error('Error getting all todos:', error);
      throw error;
    }
  }

  /**
   * Get todo by ID
   */
  static async getTodoById(id: string, userId: string): Promise<Todo> {
    try {
      // Try to get from cache
      const cached = await CacheService.getTodoItem<Todo>(id);
      if (cached) {
        // Verify ownership
        assert.hasPermission(cached.userId === userId, 'You do not have permission to view this todo');
        return cached;
      }

      // Query database
      const todo = await Todo.findByPk(id);
      assert.exists(todo, 'Todo not found');

      // Verify ownership
      assert.hasPermission(todo.userId === userId, 'You do not have permission to view this todo');

      // Cache the todo
      await CacheService.setTodoItem(id, todo);

      logger.info(`Retrieved todo ${id} for user ${userId}`);
      return todo;
    } catch (error) {
      logger.error(`Error getting todo ${id}:`, error);
      throw error;
    }
  }

  /**
   * Create new todo
   */
  static async createTodo(userId: string, input: CreateTodoInput): Promise<Todo> {
    try {
      const todo = await Todo.create({
        ...input,
        userId,
      });

      // Invalidate caches
      await CacheService.invalidateTodoCaches(userId);

      logger.info(`Created todo ${todo.id} for user ${userId}`);
      return todo;
    } catch (error) {
      logger.error('Error creating todo:', error);
      throw error;
    }
  }

  /**
   * Update todo
   */
  static async updateTodo(userId: string, input: UpdateTodoInput): Promise<Todo> {
    try {
      const { id, ...updates } = input;

      // Get todo and verify ownership
      const todo = await Todo.findByPk(id);
      assert.exists(todo, 'Todo not found');
      assert.hasPermission(todo.userId === userId, 'You do not have permission to update this todo');

      // Update todo
      await todo.update(updates);

      // Invalidate caches
      await CacheService.invalidateTodoCaches(userId, id);

      logger.info(`Updated todo ${id} for user ${userId}`);
      return todo;
    } catch (error) {
      logger.error(`Error updating todo ${input.id}:`, error);
      throw error;
    }
  }

  /**
   * Delete todo (soft delete)
   */
  static async deleteTodo(id: string, userId: string): Promise<void> {
    try {
      // Get todo and verify ownership
      const todo = await Todo.findByPk(id);
      assert.exists(todo, 'Todo not found');
      assert.hasPermission(todo.userId === userId, 'You do not have permission to delete this todo');

      // Soft delete
      await todo.destroy();

      // Invalidate caches
      await CacheService.invalidateTodoCaches(userId, id);

      logger.info(`Deleted todo ${id} for user ${userId}`);
    } catch (error) {
      logger.error(`Error deleting todo ${id}:`, error);
      throw error;
    }
  }

  /**
   * Get todo statistics
   */
  static async getTodoStats(userId: string): Promise<TodoStatsResponse> {
    try {
      // Try to get from cache
      const cached = await CacheService.getTodoStats<TodoStatsResponse>(userId);
      if (cached) {
        return cached;
      }

      // Get all todos for user
      const todos = await Todo.findAll({
        where: { userId },
      });

      // Calculate stats
      const total = todos.length;

      const byStatus = {
        [TodoStatus.PENDING]: todos.filter((t) => t.status === TodoStatus.PENDING).length,
        [TodoStatus.IN_PROGRESS]: todos.filter((t) => t.status === TodoStatus.IN_PROGRESS).length,
        [TodoStatus.COMPLETED]: todos.filter((t) => t.status === TodoStatus.COMPLETED).length,
      };

      const byPriority = {
        [TodoPriority.LOW]: todos.filter((t) => t.priority === TodoPriority.LOW).length,
        [TodoPriority.MEDIUM]: todos.filter((t) => t.priority === TodoPriority.MEDIUM).length,
        [TodoPriority.HIGH]: todos.filter((t) => t.priority === TodoPriority.HIGH).length,
      };

      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const weekFromNow = new Date(today);
      weekFromNow.setDate(weekFromNow.getDate() + 7);

      const overdue = todos.filter(
        (t) => t.dueDate && t.dueDate < now && t.status !== TodoStatus.COMPLETED
      ).length;

      const dueToday = todos.filter(
        (t) =>
          t.dueDate &&
          t.dueDate >= today &&
          t.dueDate < new Date(today.getTime() + 24 * 60 * 60 * 1000)
      ).length;

      const dueThisWeek = todos.filter(
        (t) => t.dueDate && t.dueDate >= today && t.dueDate < weekFromNow
      ).length;

      const stats: TodoStatsResponse = {
        total,
        byStatus,
        byPriority,
        overdue,
        dueToday,
        dueThisWeek,
      };

      // Cache the stats
      await CacheService.setTodoStats(userId, stats);

      logger.info(`Retrieved stats for user ${userId}`);
      return stats;
    } catch (error) {
      logger.error('Error getting todo stats:', error);
      throw error;
    }
  }

  /**
   * Build where clause for filtering
   */
  private static buildWhereClause(
    userId: string,
    filters: TodoFilters
  ): Record<string, unknown> {
    const where: Record<string, unknown> = { userId };

    if (filters.status) {
      where.status = filters.status;
    }

    if (filters.priority) {
      where.priority = filters.priority;
    }

    if (filters.search) {
      where[Op.or as unknown as string] = [
        { title: { [Op.iLike]: `%${filters.search}%` } },
        { description: { [Op.iLike]: `%${filters.search}%` } },
      ];
    }

    if (filters.dueBefore || filters.dueAfter) {
      where.dueDate = {};
      if (filters.dueBefore) {
        (where.dueDate as Record<string, unknown>)[Op.lte as unknown as string] =
          filters.dueBefore;
      }
      if (filters.dueAfter) {
        (where.dueDate as Record<string, unknown>)[Op.gte as unknown as string] = filters.dueAfter;
      }
    }

    return where;
  }
}
