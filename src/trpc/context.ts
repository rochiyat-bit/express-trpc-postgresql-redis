import { inferAsyncReturnType } from '@trpc/server';
import { CreateExpressContextOptions } from '@trpc/server/adapters/express';
import { AuthService } from '../services/auth.service';
import { logger } from '../utils/logger';

/**
 * Create tRPC context from Express request
 */
export const createContext = async ({ req, res }: CreateExpressContextOptions) => {
  /**
   * Extract JWT token from Authorization header
   */
  const getUser = async () => {
    try {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return null;
      }

      const token = authHeader.substring(7);
      const payload = AuthService.verifyToken(token);

      // Get user from database
      const user = await AuthService.getCurrentUser(payload.userId);
      return user;
    } catch (error) {
      logger.debug('Error getting user from token:', error);
      return null;
    }
  };

  const user = await getUser();

  return {
    req,
    res,
    user,
  };
};

/**
 * Export context type
 */
export type Context = inferAsyncReturnType<typeof createContext>;
