import { beforeAll, afterAll, afterEach } from 'vitest';
import { sequelize } from '../src/config/database';
import { redisClient } from '../src/config/redis';

/**
 * Setup test database before all tests
 */
beforeAll(async () => {
  try {
    // Authenticate database connection
    await sequelize.authenticate();

    // Sync database (drop and recreate tables)
    await sequelize.sync({ force: true });

    // Test Redis connection
    await redisClient.ping();

    console.log('✅ Test environment setup complete');
  } catch (error) {
    console.error('❌ Test environment setup failed:', error);
    throw error;
  }
});

/**
 * Clear Redis cache after each test
 */
afterEach(async () => {
  try {
    // Clear Redis cache
    await redisClient.flushdb();
  } catch (error) {
    console.error('❌ Error clearing cache:', error);
  }
});

/**
 * Cleanup after all tests
 */
afterAll(async () => {
  try {
    // Close database connection
    await sequelize.close();

    // Close Redis connection
    await redisClient.quit();

    console.log('✅ Test environment cleanup complete');
  } catch (error) {
    console.error('❌ Test environment cleanup failed:', error);
  }
});
