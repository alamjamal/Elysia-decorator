import { config } from "../../config/env";
import { verifyAccessToken, extractToken } from "./jwt.utils";

export const jwtGuard = async (ctx: any, next: any) => {
  const authHeader = ctx.request?.headers?.get?.("authorization");
  console.log("🔐 JWT Guard - Authorization header:", authHeader);

  if (!authHeader?.startsWith("Bearer ")) {
    console.log("❌ Missing or invalid Authorization header");
    ctx.set.status = 401;
    throw new Error("Unauthorized: Missing or invalid Authorization header");
  }

  try {
    const token = extractToken(authHeader);
    console.log("🔑 JWT Token:", token.substring(0, 20) + "...");

    const payload = await verifyAccessToken(token);

    if (!payload) {
      ctx.set.status = 403;
      throw new Error("Forbidden: Invalid or expired token");
    }

    console.log("✅ JWT Verified - User:", payload);

    // Attach user to context
    (ctx as any).user = payload;
    console.log("📝 Set ctx.user:", ctx.user);

    // Continue to next middleware/handler
    const result = await next();
    console.log("🔄 After next() in jwtGuard");

    return result;
  } catch (err: any) {
    console.log("❌ JWT Verification failed:", err.message);
    // Re-throw to let Elysia's error handler manage it
    throw err;
  }
};
