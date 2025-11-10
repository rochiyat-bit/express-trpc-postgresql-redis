import { TRPCError } from '@trpc/server';
import { middleware } from '../trpc';
import { logger } from '../../utils/logger';

/**
 * Authentication middleware
 * Ensures user is authenticated before proceeding
 */
export const isAuthenticated = middleware(async ({ ctx, next }) => {
  if (!ctx.user) {
    logger.warn('Unauthorized access attempt');
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: 'You must be logged in to access this resource',
    });
  }

  return next({
    ctx: {
      ...ctx,
      user: ctx.user, // Now TypeScript knows user is not null
    },
  });
});
