import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import { createExpressMiddleware } from '@trpc/server/adapters/express';
import { createOpenApiExpressMiddleware } from 'trpc-openapi';
import { generateOpenApiDocument } from 'trpc-openapi';
import { appRouter } from './trpc/router';
import { createContext } from './trpc/context';
import { env } from './config/env';
import { logger } from './utils/logger';

/**
 * Create Express application
 */
export const createApp = () => {
  const app = express();

  /**
   * Security middleware
   */
  app.use(helmet());

  /**
   * CORS configuration
   */
  app.use(
    cors({
      origin: env.CORS_ORIGIN,
      credentials: true,
    })
  );

  /**
   * Body parsing middleware
   */
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  /**
   * Compression middleware
   */
  app.use(compression());

  /**
   * Rate limiting
   */
  const limiter = rateLimit({
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    max: env.RATE_LIMIT_MAX_REQUESTS,
    message: 'Too many requests from this IP, please try again later',
    standardHeaders: true,
    legacyHeaders: false,
  });

  app.use('/api', limiter);

  /**
   * Request logging middleware
   */
  app.use((req: Request, res: Response, next: NextFunction) => {
    const start = Date.now();

    res.on('finish', () => {
      const duration = Date.now() - start;
      logger.info({
        method: req.method,
        path: req.path,
        status: res.statusCode,
        duration: `${duration}ms`,
        ip: req.ip,
      });
    });

    next();
  });

  /**
   * Health check endpoint
   */
  app.get('/health', (_req: Request, res: Response) => {
    res.status(200).json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: env.NODE_ENV,
    });
  });

  /**
   * Root endpoint
   */
  app.get('/', (_req: Request, res: Response) => {
    res.json({
      name: 'Todo tRPC API',
      version: '1.0.0',
      description: 'Production-ready Todo List API with tRPC, Express, PostgreSQL, and Redis',
      endpoints: {
        health: '/health',
        trpc: env.API_PREFIX,
        openapi: '/api',
        docs: '/api/docs',
      },
    });
  });

  /**
   * OpenAPI document generation
   */
  const openApiDocument = generateOpenApiDocument(appRouter, {
    title: 'Todo tRPC API',
    version: '1.0.0',
    description: 'Production-ready Todo List API with tRPC, Express, PostgreSQL, and Redis',
    baseUrl: `http://localhost:${env.PORT}/api`,
    tags: ['todos', 'auth'],
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  });

  /**
   * Swagger UI endpoint
   */
  app.get('/api/docs', (_req: Request, res: Response) => {
    res.send(`
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Todo API Documentation</title>
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.11.0/swagger-ui.css">
      </head>
      <body>
        <div id="swagger-ui"></div>
        <script src="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.11.0/swagger-ui-bundle.js"></script>
        <script>
          window.onload = function() {
            SwaggerUIBundle({
              url: '/api/openapi.json',
              dom_id: '#swagger-ui',
              deepLinking: true,
              presets: [
                SwaggerUIBundle.presets.apis,
                SwaggerUIBundle.SwaggerUIStandalonePreset
              ],
            });
          };
        </script>
      </body>
      </html>
    `);
  });

  /**
   * OpenAPI JSON endpoint
   */
  app.get('/api/openapi.json', (_req: Request, res: Response) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(openApiDocument);
  });

  /**
   * tRPC middleware (for tRPC client)
   */
  app.use(
    env.API_PREFIX,
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );

  /**
   * OpenAPI REST endpoints
   */
  app.use(
    '/api',
    createOpenApiExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );

  /**
   * 404 handler
   */
  app.use((_req: Request, res: Response) => {
    res.status(404).json({
      error: 'Not Found',
      message: 'The requested resource was not found',
    });
  });

  /**
   * Global error handler
   */
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    logger.error('Unhandled error:', err);

    res.status(500).json({
      error: 'Internal Server Error',
      message: env.NODE_ENV === 'development' ? err.message : 'An unexpected error occurred',
      ...(env.NODE_ENV === 'development' && { stack: err.stack }),
    });
  });

  return app;
};
