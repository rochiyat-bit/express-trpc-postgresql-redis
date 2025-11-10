import { middleware } from '../trpc';
import { logger } from '../../utils/logger';

/**
 * Cache middleware
 * Logs cache operations for debugging
 */
export const withCache = middleware(async ({ ctx, next, path }) => {
  const start = Date.now();

  const result = await next({ ctx });

  const duration = Date.now() - start;
  logger.debug(`[${path}] Executed in ${duration}ms`);

  return result;
});
