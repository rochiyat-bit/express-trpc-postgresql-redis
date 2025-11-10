import { Sequelize } from 'sequelize-typescript';
import { env } from './env';
import { logger } from '../utils/logger';
import path from 'path';

/**
 * Database connection configuration
 */
const dbConfig = {
  host: env.DB_HOST,
  port: env.DB_PORT,
  database: env.DB_NAME,
  username: env.DB_USER,
  password: env.DB_PASSWORD,
  dialect: 'postgres' as const,
  logging: env.NODE_ENV === 'development' ? (msg: string) => logger.debug(msg) : false,
  pool: {
    max: env.DB_POOL_MAX,
    min: env.DB_POOL_MIN,
    acquire: env.DB_POOL_ACQUIRE,
    idle: env.DB_POOL_IDLE,
  },
  define: {
    timestamps: true,
    underscored: true,
    paranoid: true, // Soft deletes
  },
};

/**
 * Initialize Sequelize instance
 */
export const sequelize = new Sequelize(
  env.VERCEL_POSTGRES_URL || env.DATABASE_URL || dbConfig.database,
  env.VERCEL_POSTGRES_URL || env.DATABASE_URL ? undefined : dbConfig.username,
  env.VERCEL_POSTGRES_URL || env.DATABASE_URL ? undefined : dbConfig.password,
  {
    ...(env.VERCEL_POSTGRES_URL || env.DATABASE_URL
      ? {
          dialect: 'postgres',
          dialectOptions: {
            ssl: {
              require: true,
              rejectUnauthorized: false,
            },
          },
        }
      : dbConfig),
    models: [path.join(__dirname, '../models')],
  }
);

/**
 * Test database connection
 */
export const testConnection = async (): Promise<void> => {
  try {
    await sequelize.authenticate();
    logger.info('✅ Database connection established successfully');
  } catch (error) {
    logger.error('❌ Unable to connect to the database:', error);
    throw error;
  }
};

/**
 * Sync database models (use migrations in production)
 */
export const syncDatabase = async (force = false): Promise<void> => {
  try {
    if (env.NODE_ENV === 'development' || env.NODE_ENV === 'test') {
      await sequelize.sync({ force, alter: !force });
      logger.info(`✅ Database synced ${force ? '(force mode)' : '(alter mode)'}`);
    } else {
      logger.warn('⚠️  Database sync skipped in production. Use migrations instead.');
    }
  } catch (error) {
    logger.error('❌ Database sync failed:', error);
    throw error;
  }
};

/**
 * Close database connection
 */
export const closeConnection = async (): Promise<void> => {
  try {
    await sequelize.close();
    logger.info('✅ Database connection closed');
  } catch (error) {
    logger.error('❌ Error closing database connection:', error);
    throw error;
  }
};

/**
 * Export database instance
 */
export default sequelize;
