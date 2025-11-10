# Todo tRPC API

A production-ready, fully-featured Todo List API built with tRPC, Express.js, PostgreSQL, and Redis. This boilerplate provides a solid foundation for building type-safe, scalable REST and tRPC APIs with comprehensive testing, caching, and deployment configurations.

## Features

- **Type-Safe API**: Built with tRPC v10 for end-to-end type safety
- **Modern Stack**: Express.js + TypeScript + PostgreSQL + Redis
- **ORM**: Sequelize v6 with TypeScript decorators
- **Validation**: Zod schemas integrated with tRPC
- **Caching**: Redis-based caching with automatic invalidation
- **Authentication**: JWT-based authentication with bcrypt password hashing
- **Testing**: Comprehensive test suite with Vitest + Supertest (80%+ coverage)
- **API Documentation**: Auto-generated Swagger/OpenAPI documentation
- **Docker**: Multi-stage Dockerfile + Docker Compose for easy deployment
- **Deployment**: Vercel-ready configuration with serverless support
- **Security**: Helmet, CORS, rate limiting, input sanitization
- **Logging**: Structured logging with Pino
- **Code Quality**: ESLint + Prettier + TypeScript strict mode

## Tech Stack

| Category | Technology |
|----------|-----------|
| Runtime | Node.js 18+ |
| Framework | Express.js |
| API Layer | tRPC v10 |
| Language | TypeScript (strict mode) |
| Database | PostgreSQL 15+ |
| ORM | Sequelize v6 + sequelize-typescript |
| Cache | Redis 7+ |
| Validation | Zod |
| Testing | Vitest + Supertest |
| Documentation | Swagger/OpenAPI (trpc-openapi) |
| Logging | Pino |
| Containerization | Docker + Docker Compose |
| Deployment | Vercel |

## Project Structure

```
todo-trpc-api/
├── src/
│   ├── config/             # Configuration files
│   │   ├── database.ts     # Sequelize configuration
│   │   ├── redis.ts        # Redis client setup
│   │   └── env.ts          # Environment variables validation
│   ├── models/             # Sequelize models
│   │   ├── todo.model.ts   # Todo model
│   │   ├── user.model.ts   # User model
│   │   └── index.ts        # Model exports
│   ├── db/
│   │   ├── config.js       # Sequelize CLI config
│   │   ├── migrations/     # Database migrations
│   │   └── seeders/        # Sample data seeders
│   ├── trpc/               # tRPC configuration
│   │   ├── context.ts      # tRPC context
│   │   ├── trpc.ts         # tRPC instance
│   │   ├── router.ts       # Root router
│   │   ├── routers/        # Feature routers
│   │   │   ├── todo.router.ts
│   │   │   └── auth.router.ts
│   │   └── middleware/     # tRPC middleware
│   │       ├── auth.middleware.ts
│   │       └── cache.middleware.ts
│   ├── services/           # Business logic
│   │   ├── todo.service.ts
│   │   ├── auth.service.ts
│   │   └── cache.service.ts
│   ├── schemas/            # Zod validation schemas
│   │   ├── todo.schema.ts
│   │   └── auth.schema.ts
│   ├── utils/              # Utility functions
│   │   ├── error-handler.ts
│   │   └── logger.ts
│   ├── app.ts              # Express app setup
│   └── server.ts           # Server entry point
├── tests/
│   ├── setup.ts            # Test configuration
│   ├── todo.test.ts        # Todo service tests
│   ├── auth.test.ts        # Auth service tests
│   └── integration/        # Integration tests
│       └── api.test.ts
├── docker/
│   ├── Dockerfile          # Multi-stage Docker build
│   └── docker-compose.yml  # Local development stack
├── .env.example            # Environment variables template
├── .env.development        # Development environment
├── .env.test               # Test environment
├── tsconfig.json           # TypeScript configuration
├── vitest.config.ts        # Vitest configuration
├── vercel.json             # Vercel deployment config
└── package.json
```

## Prerequisites

- Node.js 18+ and npm 9+
- PostgreSQL 15+
- Redis 7+
- Docker and Docker Compose (optional, for containerized development)

## Getting Started

### 1. Installation

```bash
# Clone the repository
git clone <repository-url>
cd todo-trpc-api

# Install dependencies
npm install
```

### 2. Environment Setup

```bash
# Copy environment variables
cp .env.example .env.development

# Edit .env.development with your configuration
# For quick start with Docker, the defaults should work
```

### 3. Database Setup

#### Option A: Using Docker (Recommended for Development)

```bash
# Start PostgreSQL and Redis with Docker Compose
npm run docker:up

# Run migrations
npm run db:migrate

# Seed sample data (optional)
npm run db:seed
```

#### Option B: Local PostgreSQL and Redis

```bash
# Make sure PostgreSQL and Redis are running locally
# Update .env.development with your database credentials

# Run migrations
npm run db:migrate

# Seed sample data (optional)
npm run db:seed
```

### 4. Start Development Server

```bash
npm run dev
```

The API will be available at:
- **API Base**: http://localhost:3000
- **Health Check**: http://localhost:3000/health
- **API Documentation**: http://localhost:3000/api/docs
- **tRPC Endpoint**: http://localhost:3000/api/trpc
- **REST API**: http://localhost:3000/api

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment (development/test/production) | development |
| `PORT` | Server port | 3000 |
| `DATABASE_URL` | PostgreSQL connection string | - |
| `DB_HOST` | Database host | localhost |
| `DB_PORT` | Database port | 5432 |
| `DB_NAME` | Database name | todo_db |
| `DB_USER` | Database user | postgres |
| `DB_PASSWORD` | Database password | postgres |
| `REDIS_URL` | Redis connection string | - |
| `REDIS_HOST` | Redis host | localhost |
| `REDIS_PORT` | Redis port | 6379 |
| `JWT_SECRET` | JWT secret key (min 32 chars) | - |
| `JWT_EXPIRES_IN` | JWT expiration time | 7d |
| `CORS_ORIGIN` | Allowed CORS origin | http://localhost:3000 |
| `CACHE_TTL_LISTS` | Cache TTL for lists (seconds) | 300 |
| `CACHE_TTL_ITEMS` | Cache TTL for items (seconds) | 600 |
| `CACHE_TTL_STATS` | Cache TTL for stats (seconds) | 300 |

## API Documentation

### Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

### Endpoints

#### Auth Routes

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

#### Todo Routes

- `GET /api/todos` - Get all todos (protected, with pagination)
- `GET /api/todos/{id}` - Get todo by ID (protected)
- `POST /api/todos` - Create new todo (protected)
- `PATCH /api/todos/{id}` - Update todo (protected)
- `DELETE /api/todos/{id}` - Delete todo (protected)
- `GET /api/todos/stats` - Get todo statistics (protected)

### Example Requests

#### Register User

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "name": "John Doe"
  }'
```

#### Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

#### Create Todo

```bash
curl -X POST http://localhost:3000/api/todos \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your-token>" \
  -d '{
    "title": "Learn tRPC",
    "description": "Build a todo app with tRPC",
    "status": "pending",
    "priority": "high",
    "dueDate": "2024-12-31T23:59:59Z"
  }'
```

#### Get All Todos

```bash
curl -X GET "http://localhost:3000/api/todos?page=1&limit=10&status=pending" \
  -H "Authorization: Bearer <your-token>"
```

### Using tRPC Client

```typescript
import { createTRPCProxyClient, httpBatchLink } from '@trpc/client';
import type { AppRouter } from './src/trpc/router';

const client = createTRPCProxyClient<AppRouter>({
  links: [
    httpBatchLink({
      url: 'http://localhost:3000/api/trpc',
      headers() {
        return {
          authorization: `Bearer ${token}`,
        };
      },
    }),
  ],
});

// Create todo
const todo = await client.todo.create.mutate({
  title: 'Learn tRPC',
  description: 'Build a todo app',
  status: 'pending',
  priority: 'high',
});

// Get all todos
const { todos, pagination } = await client.todo.getAll.query({
  page: 1,
  limit: 10,
  status: 'pending',
});

// Get todo stats
const stats = await client.todo.getStats.query({});
```

## Testing

### Run Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### Test Coverage

The project maintains 80%+ test coverage across:
- Unit tests for services
- Integration tests for API endpoints
- Authentication and authorization tests
- Cache invalidation tests
- Error handling tests

## Docker

### Development with Docker Compose

```bash
# Start all services (PostgreSQL, Redis, App)
npm run docker:up

# View logs
npm run docker:logs

# Stop all services
npm run docker:down
```

### Production Docker Build

```bash
# Build production image
docker build -t todo-trpc-api .

# Run container
docker run -p 3000:3000 \
  -e DATABASE_URL=<your-db-url> \
  -e REDIS_URL=<your-redis-url> \
  -e JWT_SECRET=<your-secret> \
  todo-trpc-api
```

## Deployment

### Vercel Deployment

#### Prerequisites

1. Install Vercel CLI: `npm i -g vercel`
2. Setup Vercel Postgres or external PostgreSQL database
3. Setup Upstash Redis or external Redis instance

#### Deploy

```bash
# Login to Vercel
vercel login

# Set environment variables
vercel env add DATABASE_URL
vercel env add REDIS_URL
vercel env add JWT_SECRET
vercel env add CORS_ORIGIN

# Deploy
vercel

# Deploy to production
vercel --prod
```

#### Environment Variables for Vercel

Set these in your Vercel project settings or via CLI:

- `DATABASE_URL` - PostgreSQL connection string (use Vercel Postgres)
- `REDIS_URL` - Redis connection string (use Upstash Redis)
- `JWT_SECRET` - Your JWT secret key (min 32 characters)
- `CORS_ORIGIN` - Your frontend URL

### Other Deployment Options

- **Heroku**: Use the provided Dockerfile
- **AWS**: Deploy with ECS/EKS using Docker
- **DigitalOcean**: Use App Platform with Docker
- **Railway**: Direct deployment from GitHub

## Database Migrations

### Create Migration

```bash
# Using Sequelize CLI
npx sequelize-cli migration:generate --name migration-name
```

### Run Migrations

```bash
# Run all pending migrations
npm run db:migrate

# Undo last migration
npm run db:migrate:undo

# Reset database (caution: drops all data)
npm run db:reset
```

## Code Quality

### Linting

```bash
# Run ESLint
npm run lint

# Fix ESLint errors
npm run lint:fix
```

### Formatting

```bash
# Format code with Prettier
npm run format

# Check formatting
npm run format:check
```

### Type Checking

```bash
npm run type-check
```

## Performance Optimization

### Caching Strategy

The application implements a multi-layer caching strategy:

1. **List Caching**: Todo lists are cached for 5 minutes
2. **Item Caching**: Individual todos are cached for 10 minutes
3. **Stats Caching**: Statistics are cached for 5 minutes
4. **Automatic Invalidation**: Caches are invalidated on create/update/delete operations

### Database Optimization

- Connection pooling (20 max connections)
- Indexed fields for faster queries
- Lazy loading for associations
- Pagination support (default: 10 items per page)

## Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: bcrypt with salt rounds
- **Rate Limiting**: 100 requests per 15 minutes per IP
- **CORS**: Configurable cross-origin resource sharing
- **Helmet**: Security headers
- **Input Validation**: Zod schemas with sanitization
- **SQL Injection Prevention**: Parameterized queries via Sequelize

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Coding Standards

- Follow TypeScript strict mode
- No `any` types allowed
- Write comprehensive tests for new features
- Follow existing code style (enforced by ESLint/Prettier)
- Add JSDoc comments for complex functions
- Update README for new features

## Troubleshooting

### Common Issues

#### Database Connection Error

```bash
# Check if PostgreSQL is running
docker ps | grep postgres

# Check connection settings in .env.development
```

#### Redis Connection Error

```bash
# Check if Redis is running
docker ps | grep redis

# Test Redis connection
redis-cli ping
```

#### Port Already in Use

```bash
# Change PORT in .env.development
PORT=3001
```

#### Migration Errors

```bash
# Reset database and run migrations again
npm run db:reset
```

## License

MIT License - see LICENSE file for details

## Support

For issues, questions, or contributions, please open an issue on GitHub.

## Acknowledgments

Built with:
- [tRPC](https://trpc.io/)
- [Express.js](https://expressjs.com/)
- [Sequelize](https://sequelize.org/)
- [Redis](https://redis.io/)
- [PostgreSQL](https://www.postgresql.org/)
- [TypeScript](https://www.typescriptlang.org/)
- [Vitest](https://vitest.dev/)
- [Zod](https://zod.dev/)

---

**Happy Coding!** 🚀
