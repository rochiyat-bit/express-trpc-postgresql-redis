import { TRPCError } from '@trpc/server';
import { logger } from './logger';

/**
 * Custom error classes
 */
export class AppError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500,
    public code: string = 'INTERNAL_SERVER_ERROR'
  ) {
    super(message);
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 400, 'VALIDATION_ERROR');
  }
}

export class NotFoundError extends AppError {
  constructor(message: string) {
    super(message, 404, 'NOT_FOUND');
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = 'Unauthorized') {
    super(message, 401, 'UNAUTHORIZED');
  }
}

export class ForbiddenError extends AppError {
  constructor(message: string = 'Forbidden') {
    super(message, 403, 'FORBIDDEN');
  }
}

export class ConflictError extends AppError {
  constructor(message: string) {
    super(message, 409, 'CONFLICT');
  }
}

/**
 * Map AppError to TRPCError
 */
export const mapAppErrorToTRPCError = (error: AppError): TRPCError => {
  const codeMap: Record<string, TRPCError['code']> = {
    VALIDATION_ERROR: 'BAD_REQUEST',
    NOT_FOUND: 'NOT_FOUND',
    UNAUTHORIZED: 'UNAUTHORIZED',
    FORBIDDEN: 'FORBIDDEN',
    CONFLICT: 'CONFLICT',
    INTERNAL_SERVER_ERROR: 'INTERNAL_SERVER_ERROR',
  };

  return new TRPCError({
    code: codeMap[error.code] || 'INTERNAL_SERVER_ERROR',
    message: error.message,
    cause: error,
  });
};

/**
 * Handle errors and convert to TRPC errors
 */
export const handleError = (error: unknown): TRPCError => {
  // Log error
  logger.error('Error occurred:', error);

  // Handle AppError
  if (error instanceof AppError) {
    return mapAppErrorToTRPCError(error);
  }

  // Handle TRPCError
  if (error instanceof TRPCError) {
    return error;
  }

  // Handle Sequelize errors
  if (error && typeof error === 'object' && 'name' in error) {
    const err = error as { name: string; message: string };

    // Sequelize validation errors
    if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
      return new TRPCError({
        code: 'BAD_REQUEST',
        message: err.message,
        cause: error,
      });
    }

    // Sequelize not found errors
    if (err.name === 'SequelizeEmptyResultError') {
      return new TRPCError({
        code: 'NOT_FOUND',
        message: 'Resource not found',
        cause: error,
      });
    }

    // Database connection errors
    if (
      err.name === 'SequelizeConnectionError' ||
      err.name === 'SequelizeConnectionRefusedError'
    ) {
      return new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Database connection error',
        cause: error,
      });
    }
  }

  // Handle Zod validation errors
  if (error && typeof error === 'object' && 'name' in error && error.name === 'ZodError') {
    return new TRPCError({
      code: 'BAD_REQUEST',
      message: 'Validation error',
      cause: error,
    });
  }

  // Default error
  return new TRPCError({
    code: 'INTERNAL_SERVER_ERROR',
    message: error instanceof Error ? error.message : 'An unexpected error occurred',
    cause: error,
  });
};

/**
 * Error formatter for tRPC
 */
export const formatError = (error: TRPCError) => {
  // Log error details in development
  if (process.env.NODE_ENV === 'development') {
    logger.error('TRPC Error:', {
      code: error.code,
      message: error.message,
      cause: error.cause,
      stack: error.stack,
    });
  }

  return {
    code: error.code,
    message: error.message,
    ...(process.env.NODE_ENV === 'development' && {
      stack: error.stack,
      cause: error.cause,
    }),
  };
};

/**
 * Assert functions for error handling
 */
export const assert = {
  /**
   * Assert that value is truthy
   */
  exists: <T>(value: T | null | undefined, message: string): T => {
    if (value === null || value === undefined) {
      throw new NotFoundError(message);
    }
    return value;
  },

  /**
   * Assert that value is valid
   */
  isValid: (condition: boolean, message: string): void => {
    if (!condition) {
      throw new ValidationError(message);
    }
  },

  /**
   * Assert that user is authorized
   */
  isAuthorized: (condition: boolean, message: string = 'Unauthorized'): void => {
    if (!condition) {
      throw new UnauthorizedError(message);
    }
  },

  /**
   * Assert that user has permission
   */
  hasPermission: (condition: boolean, message: string = 'Forbidden'): void => {
    if (!condition) {
      throw new ForbiddenError(message);
    }
  },
};
