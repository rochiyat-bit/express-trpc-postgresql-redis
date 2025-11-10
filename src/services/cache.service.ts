import { redis } from '../config/redis';
import { env } from '../config/env';
import { logger } from '../utils/logger';

/**
 * Cache key prefixes
 */
export const CacheKeys = {
  TODO_LIST: (userId: string, filters: string) => `todos:list:${userId}:${filters}`,
  TODO_ITEM: (id: string) => `todo:${id}`,
  TODO_STATS: (userId: string) => `stats:${userId}`,
  USER: (id: string) => `user:${id}`,
} as const;

/**
 * Cache TTL values (in seconds)
 */
export const CacheTTL = {
  LISTS: env.CACHE_TTL_LISTS,
  ITEMS: env.CACHE_TTL_ITEMS,
  STATS: env.CACHE_TTL_STATS,
} as const;

/**
 * Cache service class
 */
export class CacheService {
  /**
   * Get cached todo list
   */
  static async getTodoList<T>(userId: string, filters: string): Promise<T | null> {
    const key = CacheKeys.TODO_LIST(userId, filters);
    try {
      const cached = await redis.get<T>(key);
      if (cached) {
        logger.debug(`Cache HIT: ${key}`);
        return cached;
      }
      logger.debug(`Cache MISS: ${key}`);
      return null;
    } catch (error) {
      logger.error(`Cache GET error for key ${key}:`, error);
      return null;
    }
  }

  /**
   * Set cached todo list
   */
  static async setTodoList<T>(userId: string, filters: string, data: T): Promise<void> {
    const key = CacheKeys.TODO_LIST(userId, filters);
    try {
      await redis.set(key, data, CacheTTL.LISTS);
      logger.debug(`Cache SET: ${key} (TTL: ${CacheTTL.LISTS}s)`);
    } catch (error) {
      logger.error(`Cache SET error for key ${key}:`, error);
    }
  }

  /**
   * Get cached todo item
   */
  static async getTodoItem<T>(id: string): Promise<T | null> {
    const key = CacheKeys.TODO_ITEM(id);
    try {
      const cached = await redis.get<T>(key);
      if (cached) {
        logger.debug(`Cache HIT: ${key}`);
        return cached;
      }
      logger.debug(`Cache MISS: ${key}`);
      return null;
    } catch (error) {
      logger.error(`Cache GET error for key ${key}:`, error);
      return null;
    }
  }

  /**
   * Set cached todo item
   */
  static async setTodoItem<T>(id: string, data: T): Promise<void> {
    const key = CacheKeys.TODO_ITEM(id);
    try {
      await redis.set(key, data, CacheTTL.ITEMS);
      logger.debug(`Cache SET: ${key} (TTL: ${CacheTTL.ITEMS}s)`);
    } catch (error) {
      logger.error(`Cache SET error for key ${key}:`, error);
    }
  }

  /**
   * Get cached todo stats
   */
  static async getTodoStats<T>(userId: string): Promise<T | null> {
    const key = CacheKeys.TODO_STATS(userId);
    try {
      const cached = await redis.get<T>(key);
      if (cached) {
        logger.debug(`Cache HIT: ${key}`);
        return cached;
      }
      logger.debug(`Cache MISS: ${key}`);
      return null;
    } catch (error) {
      logger.error(`Cache GET error for key ${key}:`, error);
      return null;
    }
  }

  /**
   * Set cached todo stats
   */
  static async setTodoStats<T>(userId: string, data: T): Promise<void> {
    const key = CacheKeys.TODO_STATS(userId);
    try {
      await redis.set(key, data, CacheTTL.STATS);
      logger.debug(`Cache SET: ${key} (TTL: ${CacheTTL.STATS}s)`);
    } catch (error) {
      logger.error(`Cache SET error for key ${key}:`, error);
    }
  }

  /**
   * Invalidate todo caches for a user
   */
  static async invalidateTodoCaches(userId: string, todoId?: string): Promise<void> {
    try {
      // Invalidate all list caches for the user
      const listPattern = CacheKeys.TODO_LIST(userId, '*');
      await redis.delPattern(listPattern);
      logger.debug(`Cache INVALIDATE: ${listPattern}`);

      // Invalidate stats cache
      const statsKey = CacheKeys.TODO_STATS(userId);
      await redis.del(statsKey);
      logger.debug(`Cache INVALIDATE: ${statsKey}`);

      // Invalidate specific todo item if provided
      if (todoId) {
        const itemKey = CacheKeys.TODO_ITEM(todoId);
        await redis.del(itemKey);
        logger.debug(`Cache INVALIDATE: ${itemKey}`);
      }
    } catch (error) {
      logger.error(`Cache INVALIDATE error for userId ${userId}:`, error);
    }
  }

  /**
   * Invalidate single todo item cache
   */
  static async invalidateTodoItem(id: string): Promise<void> {
    const key = CacheKeys.TODO_ITEM(id);
    try {
      await redis.del(key);
      logger.debug(`Cache INVALIDATE: ${key}`);
    } catch (error) {
      logger.error(`Cache INVALIDATE error for key ${key}:`, error);
    }
  }

  /**
   * Get cached user
   */
  static async getUser<T>(id: string): Promise<T | null> {
    const key = CacheKeys.USER(id);
    try {
      const cached = await redis.get<T>(key);
      if (cached) {
        logger.debug(`Cache HIT: ${key}`);
        return cached;
      }
      logger.debug(`Cache MISS: ${key}`);
      return null;
    } catch (error) {
      logger.error(`Cache GET error for key ${key}:`, error);
      return null;
    }
  }

  /**
   * Set cached user
   */
  static async setUser<T>(id: string, data: T, ttl: number = CacheTTL.ITEMS): Promise<void> {
    const key = CacheKeys.USER(id);
    try {
      await redis.set(key, data, ttl);
      logger.debug(`Cache SET: ${key} (TTL: ${ttl}s)`);
    } catch (error) {
      logger.error(`Cache SET error for key ${key}:`, error);
    }
  }

  /**
   * Invalidate user cache
   */
  static async invalidateUser(id: string): Promise<void> {
    const key = CacheKeys.USER(id);
    try {
      await redis.del(key);
      logger.debug(`Cache INVALIDATE: ${key}`);
    } catch (error) {
      logger.error(`Cache INVALIDATE error for key ${key}:`, error);
    }
  }

  /**
   * Clear all caches (use with caution)
   */
  static async clearAll(): Promise<void> {
    try {
      await redis.delPattern('*');
      logger.warn('Cache CLEAR ALL: All caches cleared');
    } catch (error) {
      logger.error('Cache CLEAR ALL error:', error);
    }
  }
}
