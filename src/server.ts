import 'reflect-metadata';
import { createApp } from './app';
import { env } from './config/env';
import { testConnection, closeConnection, syncDatabase } from './config/database';
import { testRedisConnection, closeRedisConnection } from './config/redis';
import { logger } from './utils/logger';

/**
 * Server instance
 */
let server: ReturnType<typeof app.listen> | null = null;

/**
 * Initialize application
 */
const initializeApp = async () => {
  try {
    logger.info('🚀 Starting application...');

    // Test database connection
    await testConnection();

    // Sync database (only in development/test)
    if (env.NODE_ENV !== 'production') {
      await syncDatabase(false);
    }

    // Test Redis connection
    await testRedisConnection();

    logger.info('✅ All connections established successfully');
  } catch (error) {
    logger.fatal('❌ Failed to initialize application:', error);
    process.exit(1);
  }
};

/**
 * Start server
 */
const startServer = async () => {
  try {
    // Initialize connections
    await initializeApp();

    // Create Express app
    const app = createApp();

    // Start listening
    server = app.listen(env.PORT, () => {
      logger.info(`🚀 Server is running on port ${env.PORT}`);
      logger.info(`📚 API Documentation: http://localhost:${env.PORT}/api/docs`);
      logger.info(`🔍 Health Check: http://localhost:${env.PORT}/health`);
      logger.info(`🌍 Environment: ${env.NODE_ENV}`);
    });

    // Handle server errors
    server.on('error', (error: NodeJS.ErrnoException) => {
      if (error.code === 'EADDRINUSE') {
        logger.error(`❌ Port ${env.PORT} is already in use`);
      } else {
        logger.error('❌ Server error:', error);
      }
      process.exit(1);
    });
  } catch (error) {
    logger.fatal('❌ Failed to start server:', error);
    process.exit(1);
  }
};

/**
 * Graceful shutdown
 */
const gracefulShutdown = async (signal: string) => {
  logger.info(`\n${signal} received, starting graceful shutdown...`);

  try {
    // Stop accepting new connections
    if (server) {
      await new Promise<void>((resolve, reject) => {
        server?.close((err) => {
          if (err) {
            logger.error('❌ Error closing server:', err);
            reject(err);
          } else {
            logger.info('✅ Server closed');
            resolve();
          }
        });
      });
    }

    // Close database connection
    await closeConnection();

    // Close Redis connection
    await closeRedisConnection();

    logger.info('✅ Graceful shutdown completed');
    process.exit(0);
  } catch (error) {
    logger.error('❌ Error during graceful shutdown:', error);
    process.exit(1);
  }
};

/**
 * Process signal handlers
 */
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

/**
 * Unhandled rejection handler
 */
process.on('unhandledRejection', (reason: unknown, promise: Promise<unknown>) => {
  logger.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  gracefulShutdown('UNHANDLED_REJECTION').catch((err) => {
    logger.fatal('Failed to perform graceful shutdown:', err);
    process.exit(1);
  });
});

/**
 * Uncaught exception handler
 */
process.on('uncaughtException', (error: Error) => {
  logger.fatal('❌ Uncaught Exception:', error);
  gracefulShutdown('UNCAUGHT_EXCEPTION').catch((err) => {
    logger.fatal('Failed to perform graceful shutdown:', err);
    process.exit(1);
  });
});

/**
 * Start the application
 */
if (require.main === module) {
  startServer().catch((error) => {
    logger.fatal('Failed to start application:', error);
    process.exit(1);
  });
}

/**
 * Export for testing
 */
export { startServer, gracefulShutdown };
