import { router } from './trpc';
import { todoRouter } from './routers/todo.router';
import { authRouter } from './routers/auth.router';

/**
 * Root application router
 * Combines all feature routers
 */
export const appRouter = router({
  todo: todoRouter,
  auth: authRouter,
});

/**
 * Export type definition of API
 */
export type AppRouter = typeof appRouter;
