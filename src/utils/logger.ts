import pino from 'pino';
import { env } from '../config/env';

/**
 * Pino logger configuration
 */
const loggerConfig = {
  level: env.LOG_LEVEL,
  transport:
    env.NODE_ENV === 'development'
      ? {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'HH:MM:ss Z',
            ignore: 'pid,hostname',
            singleLine: false,
          },
        }
      : undefined,
  formatters: {
    level: (label: string) => {
      return { level: label.toUpperCase() };
    },
  },
  timestamp: pino.stdTimeFunctions.isoTime,
  base: {
    env: env.NODE_ENV,
  },
};

/**
 * Create logger instance
 */
export const logger = pino(loggerConfig);

/**
 * Create child logger with additional context
 */
export const createLogger = (context: Record<string, unknown>) => {
  return logger.child(context);
};

/**
 * Logger utility functions
 */
export const log = {
  info: (message: string, meta?: Record<string, unknown>) => {
    logger.info(meta, message);
  },
  error: (message: string, error?: unknown, meta?: Record<string, unknown>) => {
    logger.error({ ...meta, error }, message);
  },
  warn: (message: string, meta?: Record<string, unknown>) => {
    logger.warn(meta, message);
  },
  debug: (message: string, meta?: Record<string, unknown>) => {
    logger.debug(meta, message);
  },
  trace: (message: string, meta?: Record<string, unknown>) => {
    logger.trace(meta, message);
  },
  fatal: (message: string, error?: unknown, meta?: Record<string, unknown>) => {
    logger.fatal({ ...meta, error }, message);
  },
};

export default logger;
