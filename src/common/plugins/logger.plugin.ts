import { Elysia } from "elysia";
import DeviceDetector from "device-detector-js";

export interface ApplicationLogInterface {
  message: string;
  controller?: string;
  method?: string;
  url: string;
  query?: Record<string, any>;
  body?: Record<string, any>;
  params?: Record<string, any>;
  timestamp: string;
  userId?: string;
  role?: string;
  clientDetails?: {
    ip?: string;
    userAgent?: string;
    device?: any;
  };
  responseTime?: number;
  statusCode?: number;
  error?: string;
  requestId?: string;
}

export class LoggerService {
  private deviceDetector = new DeviceDetector();

  log(data: ApplicationLogInterface) {
    // Pretty print to console with colors
    console.log("\n" + "=".repeat(80));
    console.log("📊 REQUEST LOG");
    console.log("=".repeat(80));
    console.log(`🔗 Request ID: ${data.requestId}`);
    console.log(`🌐 ${data.message}`);
    console.log(`⏱️  Response Time: ${data.responseTime}s`);
    console.log(`📡 Status: ${data.statusCode}`);

    if (data.clientDetails) {
      console.log("\n🖥️  CLIENT DETAILS:");
      console.log(`   IP Address: ${data.clientDetails.ip}`);
      console.log(`   User Agent: ${data.clientDetails.userAgent}`);

      if (data.clientDetails.device) {
        const device = data.clientDetails.device;
        console.log("\n📱 DEVICE INFO:");
        if (device.client) {
          console.log(
            `   Client: ${device.client.name || "Unknown"} ${device.client.version || ""}`
          );
          console.log(`   Type: ${device.client.type || "Unknown"}`);
        }
        if (device.os) {
          console.log(
            `   OS: ${device.os.name || "Unknown"} ${device.os.version || ""}`
          );
          console.log(`   Platform: ${device.os.platform || "Unknown"}`);
        }
        if (device.device) {
          console.log(`   Device: ${device.device.type || "desktop"}`);
          console.log(`   Brand: ${device.device.brand || "Unknown"}`);
        }
      }
    }

    if (data.userId) {
      console.log(`\n👤 User ID: ${data.userId}`);
      console.log(`🔐 Role: ${data.role}`);
    }

    if (data.query && Object.keys(data.query).length > 0) {
      console.log(`\n🔍 Query Params:`, data.query);
    }

    if (data.body && Object.keys(data.body).length > 0) {
      console.log(`\n📦 Body:`, data.body);
    }

    console.log("=".repeat(80) + "\n");

    // Also log full JSON for external services
    // Uncomment this to send to external logging service
    // await fetch('https://logs.service.com/api/log', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(data)
    // });
  }

  error(data: ApplicationLogInterface & { error: string; stack?: string }) {
    console.log("\n" + "=".repeat(80));
    console.error("💥 ERROR LOG");
    console.log("=".repeat(80));
    console.error(`🔗 Request ID: ${data.requestId}`);
    console.error(`❌ ${data.message}`);
    console.error(`📡 Status: ${data.statusCode}`);
    console.error(`🐛 Error: ${data.error}`);

    if (data.clientDetails) {
      console.error(
        `\n🖥️  CLIENT: ${data.clientDetails.ip} - ${data.clientDetails.userAgent}`
      );
    }

    if (data.stack) {
      console.error(`\n📚 Stack Trace:\n${data.stack}`);
    }
    console.log("=".repeat(80) + "\n");
  }

  warn(data: ApplicationLogInterface) {
    console.warn(`⚠️  [${data.requestId}] ${data.message}`);
  }
}

const loggerService = new LoggerService();

// Store request metadata in a WeakMap (exported for use in main app)
export const requestMetadata = new WeakMap<
  Request,
  { requestId: string; startTime: number }
>();

/**
 * Logger Plugin - Similar to NestJS LoggerInterceptor
 * Logs all incoming requests and outgoing responses with timing
 */
export const loggingPlugin = new Elysia({ name: "logging" }).onRequest(
  ({ request }) => {
    const url = new URL(request.url);
    const requestId =
      request.headers.get("x-request-id") || crypto.randomUUID();
    const startTime = performance.now();

    // Store metadata for this request
    requestMetadata.set(request, { requestId, startTime });

    const userAgent = request.headers.get("user-agent") || "Unknown";
    const ip =
      request.headers.get("x-forwarded-for") ||
      request.headers.get("x-real-ip") ||
      request.headers.get("cf-connecting-ip") ||
      request.headers.get("x-client-ip") ||
      "127.0.0.1";

    console.log(
      `📥 [${requestId}] ${request.method} ${url.pathname} - IP: ${ip}`
    );
  }
);

// NOTE: onResponse was moved to main app (src/index.ts) due to Elysia plugin scoping issue
// The onResponse hook defined in a scoped plugin doesn't execute properly
// See: https://github.com/elysiajs/elysia/issues (plugin lifecycle hooks)

export const loggingPluginOnError = new Elysia({
  name: "logging-error",
}).onError(({ error, request, set }) => {
  const metadata = requestMetadata.get(request);
  const requestId = metadata?.requestId || "unknown";

  const url = new URL(request.url);
  const userAgent = request.headers.get("user-agent") || "Unknown";
  const ip =
    request.headers.get("x-forwarded-for") ||
    request.headers.get("x-real-ip") ||
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-client-ip") ||
    "127.0.0.1";

  const statusCode = typeof set.status === "number" ? set.status : 500;

  const log: ApplicationLogInterface & { error: string; stack?: string } = {
    message: `ERROR: ${request.method} ${url.pathname}`,
    url: url.pathname,
    timestamp: new Date().toISOString(),
    statusCode,
    error: error.message,
    stack: error.stack,
    requestId,
    clientDetails: {
      ip,
      userAgent,
    },
  };

  console.error(`💥 [${requestId}] ${error.message} - IP: ${ip}`);

  // Clean up metadata
  if (metadata) {
    requestMetadata.delete(request);
  }

  // Log error immediately
  loggerService.error(log);
});

/**
 * CORS Plugin - Configurable CORS headers
 */
export const corsPlugin = (options?: {
  origin?: string | string[];
  methods?: string[];
  allowedHeaders?: string[];
  credentials?: boolean;
}) => {
  const {
    origin = "*",
    methods = ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders = ["Content-Type", "Authorization"],
    credentials = true,
  } = options || {};

  return new Elysia({ name: "cors" }).onRequest(({ request, set }) => {
    const requestOrigin = request.headers.get("origin");

    // Set CORS headers
    if (Array.isArray(origin)) {
      if (requestOrigin && origin.includes(requestOrigin)) {
        set.headers["Access-Control-Allow-Origin"] = requestOrigin;
      }
    } else {
      set.headers["Access-Control-Allow-Origin"] = origin;
    }

    set.headers["Access-Control-Allow-Methods"] = methods.join(", ");
    set.headers["Access-Control-Allow-Headers"] = allowedHeaders.join(", ");

    if (credentials) {
      set.headers["Access-Control-Allow-Credentials"] = "true";
    }

    // Handle preflight
    if (request.method === "OPTIONS") {
      set.status = 204;
      return new Response(null, { status: 204 });
    }
  });
};

/**
 * Request Context Plugin - Attaches request context similar to NestJS
 */
export const requestContextPlugin = new Elysia({
  name: "request-context",
}).onRequest(({ request }) => {
  const requestId = request.headers.get("x-request-id") || crypto.randomUUID();
  const timestamp = new Date().toISOString();
  const ip =
    request.headers.get("x-forwarded-for") ||
    request.headers.get("x-real-ip") ||
    "unknown";
  const userAgent = request.headers.get("user-agent") || "unknown";

  console.log(`🔗 Request Context [${requestId}]:`, {
    url: new URL(request.url).pathname,
    method: request.method,
    timestamp,
    ip,
  });
});

export { loggerService };
