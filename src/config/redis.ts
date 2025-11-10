import Redis, { RedisOptions } from 'ioredis';
import { env } from './env';
import { logger } from '../utils/logger';

/**
 * Redis connection configuration
 */
const redisConfig: RedisOptions = {
  host: env.REDIS_HOST,
  port: env.REDIS_PORT,
  password: env.REDIS_PASSWORD || undefined,
  db: env.REDIS_DB,
  retryStrategy: (times: number) => {
    const delay = Math.min(times * 50, 2000);
    logger.warn(`Redis connection retry attempt ${times}, delay: ${delay}ms`);
    return delay;
  },
  maxRetriesPerRequest: 3,
  enableReadyCheck: true,
  showFriendlyErrorStack: env.NODE_ENV === 'development',
};

/**
 * Initialize Redis client
 */
export const redisClient = env.UPSTASH_REDIS_URL
  ? new Redis(env.UPSTASH_REDIS_URL, {
      tls: {
        rejectUnauthorized: false,
      },
      retryStrategy: redisConfig.retryStrategy,
      maxRetriesPerRequest: redisConfig.maxRetriesPerRequest,
    })
  : env.REDIS_URL
    ? new Redis(env.REDIS_URL, redisConfig)
    : new Redis(redisConfig);

/**
 * Redis connection event handlers
 */
redisClient.on('connect', () => {
  logger.info('✅ Redis client connecting...');
});

redisClient.on('ready', () => {
  logger.info('✅ Redis client ready');
});

redisClient.on('error', (error) => {
  logger.error('❌ Redis client error:', error);
});

redisClient.on('close', () => {
  logger.warn('⚠️  Redis client connection closed');
});

redisClient.on('reconnecting', () => {
  logger.info('🔄 Redis client reconnecting...');
});

/**
 * Test Redis connection
 */
export const testRedisConnection = async (): Promise<void> => {
  try {
    const pong = await redisClient.ping();
    if (pong === 'PONG') {
      logger.info('✅ Redis connection established successfully');
    }
  } catch (error) {
    logger.error('❌ Unable to connect to Redis:', error);
    throw error;
  }
};

/**
 * Close Redis connection
 */
export const closeRedisConnection = async (): Promise<void> => {
  try {
    await redisClient.quit();
    logger.info('✅ Redis connection closed');
  } catch (error) {
    logger.error('❌ Error closing Redis connection:', error);
    throw error;
  }
};

/**
 * Redis helper functions
 */
export const redis = {
  /**
   * Get value from Redis
   */
  get: async <T>(key: string): Promise<T | null> => {
    try {
      const value = await redisClient.get(key);
      return value ? (JSON.parse(value) as T) : null;
    } catch (error) {
      logger.error(`Redis GET error for key ${key}:`, error);
      return null;
    }
  },

  /**
   * Set value in Redis with optional TTL
   */
  set: async <T>(key: string, value: T, ttl?: number): Promise<boolean> => {
    try {
      const serialized = JSON.stringify(value);
      if (ttl) {
        await redisClient.setex(key, ttl, serialized);
      } else {
        await redisClient.set(key, serialized);
      }
      return true;
    } catch (error) {
      logger.error(`Redis SET error for key ${key}:`, error);
      return false;
    }
  },

  /**
   * Delete key from Redis
   */
  del: async (key: string | string[]): Promise<boolean> => {
    try {
      await redisClient.del(Array.isArray(key) ? key : [key]);
      return true;
    } catch (error) {
      logger.error(`Redis DEL error for key ${key}:`, error);
      return false;
    }
  },

  /**
   * Delete keys matching pattern
   */
  delPattern: async (pattern: string): Promise<boolean> => {
    try {
      const keys = await redisClient.keys(pattern);
      if (keys.length > 0) {
        await redisClient.del(...keys);
      }
      return true;
    } catch (error) {
      logger.error(`Redis DEL pattern error for pattern ${pattern}:`, error);
      return false;
    }
  },

  /**
   * Check if key exists
   */
  exists: async (key: string): Promise<boolean> => {
    try {
      const result = await redisClient.exists(key);
      return result === 1;
    } catch (error) {
      logger.error(`Redis EXISTS error for key ${key}:`, error);
      return false;
    }
  },

  /**
   * Get TTL for key
   */
  ttl: async (key: string): Promise<number> => {
    try {
      return await redisClient.ttl(key);
    } catch (error) {
      logger.error(`Redis TTL error for key ${key}:`, error);
      return -1;
    }
  },
};

/**
 * Export Redis client
 */
export default redisClient;
