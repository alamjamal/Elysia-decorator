import "reflect-metadata";
import * as t from "@sinclair/typebox";
import { Elysia } from "elysia";
import { decorators } from "./common/decorators/elysia-decorators";
import { openapi } from "@elysiajs/openapi";
import { Database } from "./config/database";
import { registerTables } from "./common/decorators/inject-table.decorator";
import { table } from "./modules/users/user.table";
import { otpTables } from "./modules/users/otp.table";
import { uploadTables } from "./modules/uploads/upload.table";
import { UserController } from "./modules/users/user.controller";
import { UploadController } from "./modules/uploads/upload.controller";
import { FileUploadController } from "./modules/uploads/file-upload.controller";
import { staticFileMiddleware } from "./modules/uploads/static-file.middleware";
import {
  loggingPlugin,
  loggingPluginOnError,
  corsPlugin,
  requestMetadata,
  loggerService,
} from "./common/plugins/logger.plugin";

async function bootstrap() {
  Database.getInstance();
  registerTables({ ...table, ...otpTables, ...uploadTables });

  // Create app with plugins and controllers
  const app = new Elysia()
    // Add CORS support (similar to NestJS CORS)
    .use(
      corsPlugin({
        origin: "*", // Configure based on your needs
        methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
        credentials: true,
      })
    )

    // Add logging interceptor (similar to NestJS LoggerInterceptor)
    .use(loggingPlugin)
    .use(loggingPluginOnError)

    // Add global error handler
    .onError(({ error, set }) => {
      console.error("❌ Global Error Handler:", error.message);

      // Map error to appropriate status code
      if (error.message.includes("Unauthorized")) {
        set.status = 401;
        return { error: "Unauthorized", message: error.message };
      }

      if (error.message.includes("Forbidden")) {
        set.status = 403;
        return { error: "Forbidden", message: error.message };
      }

      if (error.message.includes("Not Found")) {
        set.status = 404;
        return { error: "Not Found", message: error.message };
      }

      // Default to 500
      set.status = 500;
      return {
        error: "Internal Server Error",
        message: error.message,
        ...(process.env.NODE_ENV === "development" && { stack: error.stack }),
      };
    })

    // Add static file serving for uploaded files
    .use(staticFileMiddleware(process.env.UPLOAD_DIR || "./uploads"))

    // Add controllers (similar to NestJS providers)
    .use(
      (decorators as any)({
        controllers: [UserController, UploadController, FileUploadController],
      })
    )

    // Add OpenAPI documentation
    .use(openapi() as any)

    // Health check endpoint
    .get("/", () => ({
      message: "Elysia + Drizzle + JWT (jose) ✅",
      version: "1.0.0",
      timestamp: new Date().toISOString(),
    }))
    .get("/health", () => ({
      status: "ok",
      database: "connected",
      jwt: "jose",
      timestamp: new Date().toISOString(),
    }))

    // Add detailed response logging (moved from plugin due to Elysia scoping issue)
    .onResponse(({ request, set }) => {
      const metadata = requestMetadata.get(request);
      if (!metadata) return;

      const { requestId, startTime } = metadata;
      const endTime = performance.now();
      const responseTime = parseFloat(
        ((endTime - startTime) / 1000).toFixed(3)
      );

      const url = new URL(request.url);
      const userAgent = request.headers.get("user-agent") || "Unknown";
      const ip =
        request.headers.get("x-forwarded-for") ||
        request.headers.get("x-real-ip") ||
        request.headers.get("cf-connecting-ip") ||
        request.headers.get("x-client-ip") ||
        "127.0.0.1";

      // Parse device information
      const DeviceDetector = require("device-detector-js");
      const deviceDetector = new DeviceDetector();
      const device =
        userAgent !== "Unknown" ? deviceDetector.parse(userAgent) : null;

      const statusCode = typeof set.status === "number" ? set.status : 200;

      const log = {
        message: `${request.method} ${url.pathname}`,
        url: url.pathname,
        query: Object.fromEntries(url.searchParams),
        timestamp: new Date().toISOString(),
        responseTime,
        statusCode,
        requestId,
        clientDetails: {
          ip,
          userAgent,
          device: device
            ? {
                client: device.client,
                os: device.os,
                device: device.device,
                bot: device.bot,
              }
            : null,
        },
      };

      const emoji = statusCode >= 500 ? "💥" : statusCode >= 400 ? "⚠️" : "✅";

      console.log(
        `📤 ${emoji} [${requestId}] ${request.method} ${url.pathname} - ${statusCode} - ${responseTime}s - IP: ${ip}`
      );

      // Clean up metadata
      requestMetadata.delete(request);

      // Log detailed info
      loggerService.log(log);
    })

    // Test endpoint to demonstrate detailed logging
    .get("/test-logging", async ({ request }) => {
      // Simulate some processing
      await new Promise((resolve) => setTimeout(resolve, 100));

      return {
        message:
          "This endpoint demonstrates detailed logging with device detection",
        note: "Check your terminal for the full log output with device info and IP",
        yourIP:
          request.headers.get("x-forwarded-for") ||
          request.headers.get("x-real-ip") ||
          "127.0.0.1",
        yourUserAgent: request.headers.get("user-agent") || "Unknown",
      };
    })

    .listen(3000);

  console.log("🚀 Server running on http://localhost:3000");
  console.log("✅ JWT using jose library");
  console.log("🌐 CORS enabled");
  console.log("📝 Request logging enabled (NestJS-style)");
  console.log("🔗 Request context tracking enabled");
}

bootstrap();
