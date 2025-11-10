import { router, publicProcedure } from '../trpc';
import { isAuthenticated } from '../middleware/auth.middleware';
import { TodoService } from '../../services/todo.service';
import {
  createTodoSchema,
  updateTodoSchema,
  getTodoByIdSchema,
  deleteTodoSchema,
  getAllTodosSchema,
} from '../../schemas/todo.schema';
import { z } from 'zod';

/**
 * Protected procedure (requires authentication)
 */
const protectedProcedure = publicProcedure.use(isAuthenticated);

/**
 * Todo router with all todo-related endpoints
 */
export const todoRouter = router({
  /**
   * Get all todos with pagination and filters
   */
  getAll: protectedProcedure
    .meta({
      openapi: {
        method: 'GET',
        path: '/todos',
        tags: ['todos'],
        summary: 'Get all todos',
        description: 'Get all todos with pagination, filters, and sorting',
        protect: true,
      },
    })
    .input(getAllTodosSchema)
    .output(
      z.object({
        todos: z.array(z.any()),
        pagination: z.object({
          page: z.number(),
          limit: z.number(),
          total: z.number(),
          totalPages: z.number(),
          hasMore: z.boolean(),
        }),
      })
    )
    .query(async ({ input, ctx }) => {
      return TodoService.getAllTodos(ctx.user.id, input);
    }),

  /**
   * Get todo by ID
   */
  getById: protectedProcedure
    .meta({
      openapi: {
        method: 'GET',
        path: '/todos/{id}',
        tags: ['todos'],
        summary: 'Get todo by ID',
        description: 'Get a specific todo by its ID',
        protect: true,
      },
    })
    .input(getTodoByIdSchema)
    .output(z.any())
    .query(async ({ input, ctx }) => {
      return TodoService.getTodoById(input.id, ctx.user.id);
    }),

  /**
   * Create new todo
   */
  create: protectedProcedure
    .meta({
      openapi: {
        method: 'POST',
        path: '/todos',
        tags: ['todos'],
        summary: 'Create new todo',
        description: 'Create a new todo item',
        protect: true,
      },
    })
    .input(createTodoSchema)
    .output(z.any())
    .mutation(async ({ input, ctx }) => {
      return TodoService.createTodo(ctx.user.id, input);
    }),

  /**
   * Update todo
   */
  update: protectedProcedure
    .meta({
      openapi: {
        method: 'PATCH',
        path: '/todos/{id}',
        tags: ['todos'],
        summary: 'Update todo',
        description: 'Update an existing todo item',
        protect: true,
      },
    })
    .input(updateTodoSchema)
    .output(z.any())
    .mutation(async ({ input, ctx }) => {
      return TodoService.updateTodo(ctx.user.id, input);
    }),

  /**
   * Delete todo (soft delete)
   */
  delete: protectedProcedure
    .meta({
      openapi: {
        method: 'DELETE',
        path: '/todos/{id}',
        tags: ['todos'],
        summary: 'Delete todo',
        description: 'Soft delete a todo item',
        protect: true,
      },
    })
    .input(deleteTodoSchema)
    .output(z.object({ success: z.boolean(), message: z.string() }))
    .mutation(async ({ input, ctx }) => {
      await TodoService.deleteTodo(input.id, ctx.user.id);
      return {
        success: true,
        message: 'Todo deleted successfully',
      };
    }),

  /**
   * Get todo statistics
   */
  getStats: protectedProcedure
    .meta({
      openapi: {
        method: 'GET',
        path: '/todos/stats',
        tags: ['todos'],
        summary: 'Get todo statistics',
        description: 'Get statistics about todos (total, by status, by priority, etc.)',
        protect: true,
      },
    })
    .input(z.object({}))
    .output(z.any())
    .query(async ({ ctx }) => {
      return TodoService.getTodoStats(ctx.user.id);
    }),
});
