# Yo Te Invito - API Backend

Backend API built with Node.js, Express, TypeScript, Prisma, and PostgreSQL.

## 📁 Project Structure

```
src/
├── server.ts           # Server initialization and lifecycle
├── app.ts              # Express app configuration
├── index.ts            # Entry point
├── controllers/        # Request handlers
├── services/           # Business logic
├── repositories/       # Database access layer
├── routes/             # API routes
├── middleware/         # Custom middleware
├── lib/                # Shared libraries (errors, prisma)
└── utils/              # Utility functions (validation, logger, response)
```

## 🚀 Getting Started

### Prerequisites

- Node.js >= 18
- PostgreSQL database
- pnpm (or npm/yarn)

### Installation

1. Clone the repository and navigate to the API folder:

```bash
cd apps/api
```

2. Install dependencies:

```bash
pnpm install
```

3. Set up environment variables:

```bash
cp .env.example .env
```

Edit `.env` and configure:
- `DATABASE_URL`: PostgreSQL connection string
- `JWT_SECRET`: Secret key for JWT tokens (min 32 characters)
- `PORT`: Server port (default: 4000)

### Database Setup

1. Generate Prisma Client:

```bash
pnpm prisma:generate
```

2. Run database migrations:

```bash
pnpm prisma:migrate
```

3. (Optional) Seed the database:

```bash
pnpm seed
```

### Running the Application

#### Development Mode

```bash
pnpm dev
```

Server will run on `http://localhost:4000` with hot-reload enabled.

#### Production Mode

```bash
# Build the project
pnpm build

# Start the server
pnpm start
```

## 📜 Available Scripts

### Development

- `pnpm dev` - Start development server with hot reload
- `pnpm build` - Build for production
- `pnpm start` - Start production server

### Database (Prisma)

- `pnpm prisma:generate` - Generate Prisma Client
- `pnpm prisma:migrate` - Run database migrations
- `pnpm prisma:studio` - Open Prisma Studio (GUI)
- `pnpm prisma:push` - Push schema to database (no migration)
- `pnpm prisma:reset` - Reset database
- `pnpm seed` - Seed database with initial data

### Code Quality

- `pnpm lint` - Run ESLint
- `pnpm lint:fix` - Fix ESLint errors
- `pnpm format` - Format code with Prettier
- `pnpm format:check` - Check code formatting
- `pnpm type-check` - Run TypeScript type checking

## 🏗️ Architecture

### Layered Architecture

The project follows a clean layered architecture:

1. **Routes Layer** (`routes/`) - Defines API endpoints and route handlers
2. **Controllers Layer** (`controllers/`) - Handles HTTP requests/responses
3. **Services Layer** (`services/`) - Contains business logic
4. **Repository Layer** (`repositories/`) - Database access and queries
5. **Middleware Layer** (`middleware/`) - Request processing (auth, validation, etc.)

### Key Features

#### Error Handling

```typescript
import { AppError, asyncHandler } from './lib/errors';

// Custom operational errors
throw new AppError('User not found', 404);

// Async route handler wrapper
router.get('/users', asyncHandler(async (req, res) => {
    const users = await userService.getAll();
    res.json(users);
}));
```

#### Request Validation

```typescript
import { validate, commonSchemas } from './utils/validation';

router.post('/users', 
    validate(createUserSchema),
    asyncHandler(userController.create)
);
```

#### Standardized Responses

```typescript
import { sendSuccess, sendPaginated, sendError } from './utils/response';

// Success response
sendSuccess(res, userData, 'User created');

// Paginated response
sendPaginated(res, users, page, limit, total);
```

## 🔒 Environment Variables

Required environment variables:

```env
NODE_ENV=development
PORT=4000
DATABASE_URL="postgresql://user:password@localhost:5432/yoteinvito?schema=public"
JWT_SECRET=your-super-secret-jwt-key-change-in-production-minimum-32-characters
JWT_EXPIRES_IN=7d
WEB_URL=http://localhost:3000
SCANNER_URL=http://localhost:3001
```

## 🧪 API Endpoints

### Health Check

```bash
GET /health
```

Returns server status and information.

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user

### Events

- `GET /api/events` - List all events
- `GET /api/events/:id` - Get event details
- `POST /api/events` - Create new event (auth required)
- `PUT /api/events/:id` - Update event (auth required)
- `DELETE /api/events/:id` - Delete event (auth required)

## 🛠️ Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Validation**: Zod
- **Authentication**: JWT + bcrypt
- **Code Quality**: ESLint + Prettier

## 📝 Development Guidelines

### Code Style

- Follow TypeScript best practices
- Use async/await for asynchronous operations
- Always use the `asyncHandler` wrapper for async routes
- Throw `AppError` for operational errors
- Use Zod schemas for validation

### Git Workflow

1. Create a feature branch
2. Make your changes
3. Run linting and type checking
4. Commit with descriptive messages
5. Create a pull request

## 🐛 Troubleshooting

### Database Connection Issues

If you encounter database connection errors:

1. Verify PostgreSQL is running
2. Check `DATABASE_URL` in `.env`
3. Ensure database exists
4. Run migrations: `pnpm prisma:migrate`

### Port Already in Use

If port 4000 is already in use:

1. Change `PORT` in `.env`
2. Or kill the process using port 4000

### Type Errors

If you see TypeScript errors:

```bash
# Generate Prisma types
pnpm prisma:generate

# Check types
pnpm type-check
```

## 📄 License

Private project - All rights reserved
