/**
 * Models index file
 * Exports all models and sets up associations
 */

import User from './user.model';
import Todo from './todo.model';

/**
 * Model associations are already defined in the models using decorators:
 * - User hasMany Todos
 * - Todo belongsTo User
 */

export { User, Todo };

/**
 * Export model types
 */
export type { UserAttributes, UserCreationAttributes } from './user.model';
export type { TodoAttributes, TodoCreationAttributes } from './todo.model';
export { TodoStatus, TodoPriority } from './todo.model';
