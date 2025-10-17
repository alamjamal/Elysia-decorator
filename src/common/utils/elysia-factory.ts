import { Elysia } from "elysia";

/**
 * Create a reusable Elysia instance for maximum performance
 * This base instance can be reused across multiple controllers/modules
 *
 * Benefits:
 * - Shared context and state
 * - Consistent middleware setup
 * - Better performance through instance reuse
 * - Type-safe across all routes
 *
 * Usage:
 * ```typescript
 * const app = createElysiaBase()
 *   .use(decorators({ controllers: [UserController] }))
 *   .listen(3000);
 * ```
 */
export function createElysiaBase() {
  return new Elysia().onError(({ code, error, set }) => {
    // Global error handler
    console.error(`❌ Error [${code}]:`, error.message);
    if (code === "NOT_FOUND") {
      set.status = 404;
      return { error: "Not Found" };
    }
    set.status = 500;
    return { error: error.message };
  });
}

/**
 * Example 1: Create modular app with shared Elysia base
 * This is the RECOMMENDED pattern for maximum performance
 */
export function createModularApp() {
  // Create a single base instance
  const base = createElysiaBase();

  // User module - reuses the base
  const userModule = new Elysia({ prefix: "/users" })
    .get("/", () => ({ message: "User routes" }))
    .get("/:id", ({ params }) => ({ id: params.id }))
    .post("/login", ({ body }) => ({ message: "Login", body }));

  // Product module - reuses the base
  const productModule = new Elysia({ prefix: "/products" })
    .get("/", () => ({ message: "Product routes" }))
    .get("/:id", ({ params }) => ({ id: params.id }))
    .post("/", ({ body }) => ({ message: "Create product", body }));

  // Order module - reuses the base
  const orderModule = new Elysia({ prefix: "/orders" })
    .get("/", () => ({ message: "Order routes" }))
    .post("/", ({ body }) => ({ message: "Create order", body }));

  // Compose all modules into the base - SINGLE INSTANCE
  return base.use(userModule).use(productModule).use(orderModule).listen(3000);
}

/**
 * Example 2: Plugin pattern for shared functionality
 * Use this to create reusable middleware/plugins
 */
export const corsPlugin = new Elysia({ name: "cors" }).onRequest(({ set }) => {
  set.headers["Access-Control-Allow-Origin"] = "*";
  set.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE";
});

export const loggingPlugin = new Elysia({ name: "logging" })
  .onRequest(({ request }) => {
    console.log(`📥 ${request.method} ${new URL(request.url).pathname}`);
  })
  .onResponse(({ request }) => {
    console.log(`📤 ${request.method} ${new URL(request.url).pathname}`);
  });

/**
 * Example 3: Use plugins with base instance
 */
export function createAppWithPlugins() {
  return createElysiaBase()
    .use(corsPlugin)
    .use(loggingPlugin)
    .get("/health", () => ({ status: "ok" }))
    .listen(3000);
}

/**
 * Example 4: Creating microservices (separate instances)
 * Use this ONLY when you need truly isolated services on different ports
 */
export function createMicroservices() {
  // Auth service on port 3001
  createElysiaBase()
    .get("/health", () => ({ service: "auth", status: "healthy" }))
    .post("/login", () => ({ message: "Login" }))
    .listen(3001);

  // API service on port 3002
  createElysiaBase()
    .get("/api/data", () => ({ data: "API data" }))
    .listen(3002);

  // Admin service on port 3003
  createElysiaBase()
    .get("/admin/dashboard", () => ({ message: "Admin dashboard" }))
    .listen(3003);

  console.log("🚀 Microservices running on ports 3001, 3002, 3003");
}

/**
 * Example 5: Best practice - Single app with route groups
 * This gives maximum performance by using ONE Elysia instance
 */
export function createOptimizedApp() {
  return (
    new Elysia()
      // Global plugins
      .use(corsPlugin)
      .use(loggingPlugin)

      // Health check
      .get("/", () => ({ message: "API is running" }))
      .get("/health", () => ({ status: "ok" }))

      // Group routes by feature
      .group("/users", (app) =>
        app
          .get("/", () => ({ users: [] }))
          .get("/:id", ({ params }) => ({ user: params.id }))
          .post("/", () => ({ message: "User created" }))
      )

      .group("/products", (app) =>
        app
          .get("/", () => ({ products: [] }))
          .get("/:id", ({ params }) => ({ product: params.id }))
          .post("/", () => ({ message: "Product created" }))
      )

      .group("/orders", (app) =>
        app
          .get("/", () => ({ orders: [] }))
          .post("/", () => ({ message: "Order created" }))
      )

      .listen(3000)
  );
}
