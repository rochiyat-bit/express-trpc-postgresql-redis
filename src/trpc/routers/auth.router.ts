import { router, publicProcedure } from '../trpc';
import { isAuthenticated } from '../middleware/auth.middleware';
import { AuthService } from '../../services/auth.service';
import { registerSchema, loginSchema } from '../../schemas/auth.schema';
import { z } from 'zod';

/**
 * Protected procedure (requires authentication)
 */
const protectedProcedure = publicProcedure.use(isAuthenticated);

/**
 * Auth router with authentication endpoints
 */
export const authRouter = router({
  /**
   * Register new user
   */
  register: publicProcedure
    .meta({
      openapi: {
        method: 'POST',
        path: '/auth/register',
        tags: ['auth'],
        summary: 'Register new user',
        description: 'Create a new user account',
      },
    })
    .input(registerSchema)
    .output(
      z.object({
        user: z.any(),
        token: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      return AuthService.register(input);
    }),

  /**
   * Login user
   */
  login: publicProcedure
    .meta({
      openapi: {
        method: 'POST',
        path: '/auth/login',
        tags: ['auth'],
        summary: 'Login user',
        description: 'Authenticate user and receive JWT token',
      },
    })
    .input(loginSchema)
    .output(
      z.object({
        user: z.any(),
        token: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      return AuthService.login(input);
    }),

  /**
   * Get current user
   */
  me: protectedProcedure
    .meta({
      openapi: {
        method: 'GET',
        path: '/auth/me',
        tags: ['auth'],
        summary: 'Get current user',
        description: 'Get the currently authenticated user',
        protect: true,
      },
    })
    .input(z.object({}))
    .output(z.any())
    .query(async ({ ctx }) => {
      return ctx.user;
    }),
});
