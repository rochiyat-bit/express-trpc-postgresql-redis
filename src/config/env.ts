import { z } from 'zod';
import dotenv from 'dotenv';
import path from 'path';

/**
 * Load environment variables based on NODE_ENV
 */
const envFile =
  process.env.NODE_ENV === 'test'
    ? '.env.test'
    : process.env.NODE_ENV === 'production'
      ? '.env'
      : '.env.development';

dotenv.config({ path: path.resolve(process.cwd(), envFile) });

/**
 * Environment variables validation schema
 */
const envSchema = z.object({
  // Node Environment
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.string().transform(Number).pipe(z.number().int().positive()).default('3000'),

  // Database
  DATABASE_URL: z.string().url().optional(),
  DB_HOST: z.string().default('localhost'),
  DB_PORT: z.string().transform(Number).pipe(z.number().int().positive()).default('5432'),
  DB_NAME: z.string().min(1),
  DB_USER: z.string().min(1),
  DB_PASSWORD: z.string().min(1),
  DB_POOL_MAX: z.string().transform(Number).pipe(z.number().int().positive()).default('20'),
  DB_POOL_MIN: z.string().transform(Number).pipe(z.number().int().nonnegative()).default('5'),
  DB_POOL_ACQUIRE: z.string().transform(Number).pipe(z.number().int().positive()).default('30000'),
  DB_POOL_IDLE: z.string().transform(Number).pipe(z.number().int().positive()).default('10000'),

  // Redis
  REDIS_URL: z.string().optional(),
  REDIS_HOST: z.string().default('localhost'),
  REDIS_PORT: z.string().transform(Number).pipe(z.number().int().positive()).default('6379'),
  REDIS_PASSWORD: z.string().optional(),
  REDIS_DB: z.string().transform(Number).pipe(z.number().int().nonnegative()).default('0'),

  // JWT
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  JWT_EXPIRES_IN: z.string().default('7d'),

  // API
  API_PREFIX: z.string().default('/api/trpc'),
  CORS_ORIGIN: z.string().url().default('http://localhost:3000'),
  RATE_LIMIT_WINDOW_MS: z
    .string()
    .transform(Number)
    .pipe(z.number().int().positive())
    .default('900000'),
  RATE_LIMIT_MAX_REQUESTS: z
    .string()
    .transform(Number)
    .pipe(z.number().int().positive())
    .default('100'),

  // Cache
  CACHE_TTL_LISTS: z
    .string()
    .transform(Number)
    .pipe(z.number().int().positive())
    .default('300'),
  CACHE_TTL_ITEMS: z
    .string()
    .transform(Number)
    .pipe(z.number().int().positive())
    .default('600'),
  CACHE_TTL_STATS: z
    .string()
    .transform(Number)
    .pipe(z.number().int().positive())
    .default('300'),

  // Logging
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),

  // Vercel (Optional)
  VERCEL_POSTGRES_URL: z.string().optional(),
  UPSTASH_REDIS_URL: z.string().optional(),
});

/**
 * Validate and parse environment variables
 */
const parseEnv = () => {
  try {
    return envSchema.parse(process.env);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const missingVars = error.errors.map((err) => `${err.path.join('.')}: ${err.message}`);
      throw new Error(
        `Environment validation failed:\n${missingVars.join('\n')}\n\nPlease check your .env file.`
      );
    }
    throw error;
  }
};

/**
 * Validated environment variables
 */
export const env = parseEnv();

/**
 * Type-safe environment variables
 */
export type Env = z.infer<typeof envSchema>;
