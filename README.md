# 🚀 Elysia.js with NestJS-Style Decorators

> A production-ready ElysiaJS application with NestJS-inspired decorator-based architecture, featuring Drizzle ORM, JWT authentication, role-based authorization, and automatic DTO validation.

[![Bun](https://img.shields.io/badge/Bun-1.0+-black?logo=bun)](https://bun.sh)
[![Elysia](https://img.shields.io/badge/Elysia-1.0.0-blue)](https://elysiajs.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Drizzle ORM](https://img.shields.io/badge/Drizzle-0.44.6-green)](https://orm.drizzle.team/)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

## 📋 Table of Contents

- [Features](#-features)
- [Architecture](#-architecture)
- [Installation](#-installation)
- [Project Structure](#-project-structure)
- [Core Decorators](#-core-decorators)
- [Usage Examples](#-usage-examples)
- [Authentication Flow](#-authentication-flow)
- [Database Setup](#-database-setup)
- [API Documentation](#-api-documentation)
- [Performance](#-performance)
- [Contributing](#-contributing)

## ✨ Features

### 🎨 NestJS-Style Decorators

Transform ElysiaJS into a class-based, decorator-driven framework similar to NestJS:

- **`@Controller(path)`** - Define route controllers with base paths
- **`@Get()`, `@Post()`, `@Put()`, `@Delete()`, `@Patch()`** - HTTP method decorators
- **`@Body()`** - Automatic request body injection
- **`@Use(middleware)`** - Apply middleware to routes
- **`@Roles(...roles)`** - Role-based access control
- **`@InjectTable(table)`** - Drizzle table dependency injection

### 🔐 Advanced Authentication & Authorization

- **JWT Authentication** with token verification middleware
- **OTP (One-Time Password)** verification flow
- **Role-Based Access Control (RBAC)** with custom `@Roles` decorator
- **Middleware chaining** with proper execution order
- **Password hashing** with bcrypt

### 🗃️ Database & ORM

- **Drizzle ORM** integration with PostgreSQL
- **Singleton database connection** pattern
- **Custom `@InjectTable` decorator** for table dependency injection
- **Type-safe queries** with Drizzle query API
- **Schema migrations** with drizzle-kit
- **SSL support** for managed databases (Aiven, AWS RDS, etc.)

### ✅ Automatic DTO Validation

- **TypeBox schema validation** using Elysia's native validation
- **Compile-time schema optimization** (2-3x faster than runtime validation)
- **Detailed error messages** with path, message, and value
- **Email format validation**, min/max length, regex patterns

### 🏗️ Dependency Injection

- **TSyringe** container integration
- **Constructor-based injection** for services
- **Custom token registry** for table injection
- **`@injectable()` decorator** for service classes

### � File Upload System

- **Binary File Handling** with validation and storage
- **Multiple Upload Support** for batch operations
- **File Type Validation** with MIME type checking
- **Size Limits** with configurable restrictions
- **Static File Serving** with secure access
- **User File Management** with pagination
- **Admin Controls** for system oversight

### �📦 Additional Features

- **TypeScript** with strict type checking
- **Reflect Metadata** for decorator support
- **OpenAPI/Swagger** documentation generation
- **Docker Compose** for local PostgreSQL setup
- **Environment configuration** with dotenv
- **Production-ready error handling**

## 🏛️ Architecture

This project transforms ElysiaJS from a functional API into a **class-based, decorator-driven architecture** inspired by NestJS:

```
Traditional Elysia          →        NestJS-Style Elysia
─────────────────────────────────────────────────────────
app.post("/users", handler) →  @Controller("/users")
                                class UserController {
                                  @Post()
                                  async create() {}
                                }

Middleware as functions     →  @Use(jwtGuard)
                                @Roles(UserRole.ADMIN)

Manual validation           →  @Post("/", { body: DTO })
                                Automatic validation
```

### Design Patterns Used

- **Dependency Injection** (TSyringe)
- **Singleton Pattern** (Database connection)
- **Decorator Pattern** (Route/middleware decorators)
- **Factory Pattern** (Decorator factories)
- **Chain of Responsibility** (Middleware chain)

## 📦 Installation

### Prerequisites

- [Bun](https://bun.sh) v1.0 or higher
- PostgreSQL 14+ (local or managed)
- Node.js 18+ (optional, for drizzle-kit)

### Quick Start

```bash
# Clone the repository
git clone https://github.com/yourusername/elysia-nestjs-decorators.git
cd elysia-nestjs-decorators

# Install dependencies
bun install

# Set up environment variables
cp .env.example .env
# Edit .env with your database credentials

# Run database migrations
bun run migrate

# Start development server
bun run dev
```

The server will start at `http://localhost:3000`

## 📁 Project Structure

```
.
├── src/
│   ├── common/
│   │   ├── decorators/
│   │   │   ├── elysia-decorators.ts      # Core decorator implementation
│   │   │   ├── inject-table.decorator.ts # Table DI decorator
│   │   │   └── roles.decorator.ts        # RBAC decorator
│   │   └── enums/
│   │       └── UserRole.ts               # User role enum
│   ├── config/
│   │   ├── database.ts                   # Singleton DB connection
│   │   └── env.ts                        # Environment config
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.service.ts           # Auth business logic
│   │   │   ├── jwt.guard.ts              # JWT verification middleware
│   │   │   └── roles.guard.ts            # Role checking middleware
│   │   └── users/
│   │       ├── user.controller.ts        # User endpoints
│   │       ├── user.service.ts           # User business logic
│   │       ├── user.table.ts             # Drizzle schema
│   │       ├── user.dto.ts               # TypeBox DTOs
│   │       └── otp.table.ts              # OTP schema
│   ├── drizzle/
│   │   └── schema.ts                     # Schema registry
│   └── index.ts                          # Application entry point
├── scripts/
│   ├── migrate.js                        # Run migrations
│   ├── test-db.js                        # Test DB connection
│   └── create-tables.js                  # Manual table creation
├── drizzle/                              # Migration files
├── docker-compose.yml                    # Local PostgreSQL
├── drizzle.config.js                     # Drizzle Kit config
├── tsconfig.json                         # TypeScript config
└── package.json
```

## 🎯 Core Decorators

### Controller Decorator

Define a controller class with a base route path:

```typescript
@injectable()
@Controller("/users")
export class UserController {
  constructor(private userService: UserService) {}
}
```

### HTTP Method Decorators

```typescript
@Get("/")                                  // GET /users/
@Get("/:id")                              // GET /users/:id
@Post("/register", { body: RegisterDTO }) // POST /users/register with validation
@Put("/:id", { body: UpdateDTO })         // PUT /users/:id
@Delete("/:id")                           // DELETE /users/:id
@Patch("/:id")                            // PATCH /users/:id
```

### Body Decorator

Inject and validate request body:

```typescript
@Post("/register", { body: RegisterDTO })
async register(@Body() body: any) {
  // body is automatically validated against RegisterDTO
  return this.authService.register(body.email, body.password);
}
```

### Middleware Decorators

Apply middleware to routes:

```typescript
@Get("/admin")
@Use(jwtGuard)                           // Verify JWT token
@Roles(UserRole.ADMIN)                   // Require ADMIN role
@Use(customMiddleware)                   // Custom middleware
async adminOnly() {
  return { message: "Admin access granted" };
}
```

### InjectTable Decorator

Inject Drizzle table definitions:

```typescript
@injectable()
export class UserService {
  constructor(
    @InjectTable(userTable) private users: typeof userTable,
    @InjectTable(otpTable) private otps: typeof otpTable
  ) {}

  async findByEmail(email: string) {
    return this.db.query.userTable.findFirst({
      where: eq(this.users.email, email),
    });
  }
}
```

### Roles Decorator

Define required roles for route access:

```typescript
@Get("/users")
@Use(jwtGuard)
@Roles(UserRole.ADMIN, UserRole.MODERATOR)
async listUsers() {
  // Only ADMIN or MODERATOR can access
  return this.userService.list();
}
```

## 💡 Usage Examples

### Complete Controller Example

```typescript
import {
  Controller,
  Get,
  Post,
  Body,
  Use,
} from "@/common/decorators/elysia-decorators";
import { Roles } from "@/common/decorators/roles.decorator";
import { jwtGuard } from "@/modules/auth/jwt.guard";
import { UserRole } from "@/common/enums/UserRole";
import { injectable } from "tsyringe";

@injectable()
@Controller("/products")
export class ProductController {
  constructor(private productService: ProductService) {}

  @Get("/")
  async list() {
    return this.productService.findAll();
  }

  @Get("/:id")
  async getById(@Param() id: string) {
    return this.productService.findById(id);
  }

  @Post("/", { body: CreateProductDTO })
  @Use(jwtGuard)
  @Roles(UserRole.ADMIN)
  async create(@Body() body: any) {
    return this.productService.create(body);
  }

  @Delete("/:id")
  @Use(jwtGuard)
  @Roles(UserRole.ADMIN)
  async delete(@Param() id: string) {
    return this.productService.delete(id);
  }
}
```

### DTO with Validation

```typescript
import { t } from "elysia";

export const CreateProductDTO = t.Object({
  name: t.String({ minLength: 2, maxLength: 100 }),
  price: t.Number({ minimum: 0 }),
  description: t.Optional(t.String({ maxLength: 500 })),
  category: t.String({ minLength: 2 }),
  inStock: t.Boolean(),
  tags: t.Optional(t.Array(t.String())),
});

// Invalid request automatically returns 400:
// {
//   "statusCode": 400,
//   "error": "Bad Request",
//   "message": "Validation failed",
//   "errors": [...]
// }
```

### Service with Drizzle ORM

```typescript
import { injectable } from "tsyringe";
import { InjectTable } from "@/common/decorators/inject-table.decorator";
import { Database } from "@/config/database";
import { productTable } from "./product.table";
import { eq } from "drizzle-orm";

@injectable()
export class ProductService {
  private db = Database.getInstance();

  constructor(
    @InjectTable(productTable) private products: typeof productTable
  ) {}

  async findAll() {
    return this.db.query.productTable.findMany();
  }

  async findById(id: string) {
    return this.db.query.productTable.findFirst({
      where: eq(this.products.id, id),
    });
  }

  async create(data: any) {
    const [product] = await this.db
      .insert(this.products)
      .values(data)
      .returning();
    return product;
  }
}
```

## 🔐 Authentication Flow

### 1. User Registration

```bash
POST /users/register
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secure123",
  "mobile": "9876543210"
}
```

### 2. Login (Get OTP)

```bash
POST /users/login
{
  "email": "john@example.com",
  "password": "secure123"
}

# Response:
{ "message": "OTP sent successfully" }

# Check server console for OTP:
# 📩 OTP for john@example.com: 123456
```

### 3. Verify OTP (Get JWT)

```bash
POST /users/verify-otp
{
  "email": "john@example.com",
  "otp": "123456"
}

# Response:
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": { "id": "...", "email": "...", "role": "USER" }
}
```

### 4. Access Protected Routes

```bash
GET /users/
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Response (if ADMIN):
[{ "id": "...", "email": "...", ... }]

# Response (if not ADMIN):
{ "error": "Forbidden" } (403)
```

## 🗄️ Database Setup

### Using Docker Compose (Local Development)

```bash
# Start PostgreSQL
docker-compose up -d

# Stop PostgreSQL
docker-compose down
```

### Using Managed PostgreSQL (Aiven, AWS RDS, etc.)

Update `.env`:

```env
DATABASE_URL=postgres://user:password@host:port/database?sslmode=require
```

### Run Migrations

```bash
# Generate migration files
npx drizzle-kit generate

# Apply migrations
bun run migrate

# Or use drizzle-kit directly
npx drizzle-kit migrate
```

### Database Schema

**Users Table (`myusers`):**

```sql
CREATE TABLE myusers (
  id TEXT PRIMARY KEY,
  name TEXT,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  mobile TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL DEFAULT 'USER',
  is_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);
```

**OTP Table (`otp_codes`):**

```sql
CREATE TABLE otp_codes (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES myusers(id),
  otp TEXT NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  is_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);
```

## 📚 API Documentation

### Base URL

```
http://localhost:3000
```

### Endpoints

| Method | Endpoint            | Auth     | Description          |
| ------ | ------------------- | -------- | -------------------- |
| GET    | `/`                 | ❌       | Health check         |
| POST   | `/users/register`   | ❌       | Register new user    |
| POST   | `/users/login`      | ❌       | Login & get OTP      |
| POST   | `/users/verify-otp` | ❌       | Verify OTP & get JWT |
| GET    | `/users/`           | ✅ ADMIN | List all users       |

### OpenAPI/Swagger

Access API documentation at:

```
http://localhost:3000/swagger
```

## ⚡ Performance

### Validation Performance Comparison

| Implementation               | Requests/sec  | Latency   |
| ---------------------------- | ------------- | --------- |
| Manual TypeBox validation    | 800-1200      | 8-12ms    |
| **Elysia native validation** | **2000-4000** | **2-5ms** |

**Why is it faster?**

- Schema compiled once at startup (TypeCompiler)
- Validation at framework level (optimized Bun runtime)
- No manual error handling overhead
- Early request rejection saves CPU cycles

See [VALIDATION_COMPARISON.md](VALIDATION_COMPARISON.md) for detailed benchmarks.

## 🔧 Configuration

### Environment Variables

```env
# Database
DATABASE_URL=postgres://user:password@localhost:5432/mydb

# JWT
JWT_SECRET=your-super-secret-key-change-in-production

# Server
PORT=3000
NODE_ENV=development
```

### TypeScript Configuration

Key settings in `tsconfig.json`:

```json
{
  "compilerOptions": {
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "strict": true,
    "target": "ES2022"
  }
}
```

## 🧪 Testing

```bash
# Test database connection
node scripts/test-db.js

# Test OTP flow
./scripts/test-otp-flow.sh

# Test role guard
./scripts/test-role-guard.sh

# Test validation
./scripts/test-validation.sh
```

## 🚀 Deployment

### Build for Production

```bash
# Compile TypeScript
bun build src/index.ts --outdir=dist

# Run production server
NODE_ENV=production bun dist/index.js
```

### Environment Setup

1. Set `NODE_ENV=production`
2. Use strong `JWT_SECRET`
3. Enable SSL for database connections
4. Configure proper CORS settings
5. Set up rate limiting
6. Enable request logging

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Coding Standards

- Use TypeScript strict mode
- Follow ESLint rules
- Write descriptive commit messages
- Add JSDoc comments for public APIs
- Include tests for new features

## 📖 Documentation

- [Middleware Chain Fix](docs/MIDDLEWARE_FIX.md) - How decorator middleware execution was fixed
- [OTP Verification Fix](OTP_FIX.md) - Database schema registration issue
- [Validation Comparison](VALIDATION_COMPARISON.md) - Performance benchmarks
- [Drizzle Setup](DRIZZLE_README.md) - Database migration guide

## 🐛 Known Issues

- Decorators execute bottom-to-top (TypeScript limitation) - middleware array is reversed to compensate
- TypeBox format validators require Elysia's native validation
- macOS creates AppleDouble files that can break drizzle-kit - use `.gitignore` or `find` command to clean

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [ElysiaJS](https://elysiajs.com) - Fast and ergonomic web framework
- [Drizzle ORM](https://orm.drizzle.team) - TypeScript ORM
- [NestJS](https://nestjs.com) - Architecture inspiration
- [TSyringe](https://github.com/microsoft/tsyringe) - Dependency injection
- [TypeBox](https://github.com/sinclairzx81/typebox) - JSON Schema validation

## 📞 Support

- 📧 Email: your.email@example.com
- 💬 Discord: [Join our server](#)
- 🐦 Twitter: [@yourusername](#)
- 📝 Issues: [GitHub Issues](https://github.com/yourusername/elysia-nestjs-decorators/issues)

---

<p align="center">
  Made with ❤️ by <a href="https://github.com/yourusername">Your Name</a>
</p>

<p align="center">
  <a href="#-features">Features</a> •
  <a href="#-installation">Installation</a> •
  <a href="#-usage-examples">Examples</a> •
  <a href="#-api-documentation">API Docs</a> •
  <a href="#-contributing">Contributing</a>
</p>
