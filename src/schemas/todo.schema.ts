import { z } from 'zod';
import { TodoStatus, TodoPriority } from '../models/todo.model';

/**
 * Todo status enum schema
 */
export const todoStatusSchema = z.enum([
  TodoStatus.PENDING,
  TodoStatus.IN_PROGRESS,
  TodoStatus.COMPLETED,
]);

/**
 * Todo priority enum schema
 */
export const todoPrioritySchema = z.enum([
  TodoPriority.LOW,
  TodoPriority.MEDIUM,
  TodoPriority.HIGH,
]);

/**
 * Sort order schema
 */
export const sortOrderSchema = z.enum(['asc', 'desc', 'ASC', 'DESC']).default('desc');

/**
 * Sort by field schema
 */
export const todoSortBySchema = z
  .enum(['createdAt', 'updatedAt', 'dueDate', 'priority', 'status', 'title'])
  .default('createdAt');

/**
 * Create todo input schema
 */
export const createTodoSchema = z.object({
  title: z
    .string({
      required_error: 'Title is required',
      invalid_type_error: 'Title must be a string',
    })
    .min(1, 'Title cannot be empty')
    .max(200, 'Title must not exceed 200 characters')
    .trim(),
  description: z
    .string()
    .max(5000, 'Description must not exceed 5000 characters')
    .trim()
    .nullable()
    .optional(),
  status: todoStatusSchema.default(TodoStatus.PENDING),
  priority: todoPrioritySchema.default(TodoPriority.MEDIUM),
  dueDate: z
    .string()
    .datetime()
    .transform((str) => new Date(str))
    .nullable()
    .optional(),
});

/**
 * Update todo input schema
 */
export const updateTodoSchema = z.object({
  id: z.string().uuid('Invalid todo ID format'),
  title: z
    .string()
    .min(1, 'Title cannot be empty')
    .max(200, 'Title must not exceed 200 characters')
    .trim()
    .optional(),
  description: z
    .string()
    .max(5000, 'Description must not exceed 5000 characters')
    .trim()
    .nullable()
    .optional(),
  status: todoStatusSchema.optional(),
  priority: todoPrioritySchema.optional(),
  dueDate: z
    .string()
    .datetime()
    .transform((str) => new Date(str))
    .nullable()
    .optional(),
});

/**
 * Get todo by ID input schema
 */
export const getTodoByIdSchema = z.object({
  id: z.string().uuid('Invalid todo ID format'),
});

/**
 * Delete todo input schema
 */
export const deleteTodoSchema = z.object({
  id: z.string().uuid('Invalid todo ID format'),
});

/**
 * Pagination schema
 */
export const paginationSchema = z.object({
  page: z
    .number({
      invalid_type_error: 'Page must be a number',
    })
    .int('Page must be an integer')
    .positive('Page must be positive')
    .default(1),
  limit: z
    .number({
      invalid_type_error: 'Limit must be a number',
    })
    .int('Limit must be an integer')
    .positive('Limit must be positive')
    .max(100, 'Limit must not exceed 100')
    .default(10),
});

/**
 * Todo filters schema
 */
export const todoFiltersSchema = z.object({
  status: todoStatusSchema.optional(),
  priority: todoPrioritySchema.optional(),
  search: z.string().max(200, 'Search query must not exceed 200 characters').trim().optional(),
  dueBefore: z
    .string()
    .datetime()
    .transform((str) => new Date(str))
    .optional(),
  dueAfter: z
    .string()
    .datetime()
    .transform((str) => new Date(str))
    .optional(),
});

/**
 * Get all todos input schema
 */
export const getAllTodosSchema = paginationSchema
  .merge(todoFiltersSchema)
  .extend({
    sortBy: todoSortBySchema,
    order: sortOrderSchema,
  });

/**
 * Type exports for type inference
 */
export type CreateTodoInput = z.infer<typeof createTodoSchema>;
export type UpdateTodoInput = z.infer<typeof updateTodoSchema>;
export type GetTodoByIdInput = z.infer<typeof getTodoByIdSchema>;
export type DeleteTodoInput = z.infer<typeof deleteTodoSchema>;
export type GetAllTodosInput = z.infer<typeof getAllTodosSchema>;
export type TodoFilters = z.infer<typeof todoFiltersSchema>;
export type PaginationInput = z.infer<typeof paginationSchema>;
