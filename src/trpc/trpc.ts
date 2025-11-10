import { initTRPC } from '@trpc/server';
import { OpenApiMeta } from 'trpc-openapi';
import { Context } from './context';
import { formatError } from '../utils/error-handler';

/**
 * Initialize tRPC with context type
 */
const t = initTRPC
  .context<Context>()
  .meta<OpenApiMeta>()
  .create({
    errorFormatter({ error, shape }) {
      return {
        ...shape,
        data: {
          ...shape.data,
          ...formatError(error),
        },
      };
    },
  });

/**
 * Export reusable router and procedure builders
 */
export const router = t.router;
export const publicProcedure = t.procedure;
export const middleware = t.middleware;

/**
 * Merge routers helper
 */
export const mergeRouters = t.mergeRouters;
