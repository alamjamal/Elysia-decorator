import jwt from "jsonwebtoken";
import { config } from "../../config/env";

export const jwtGuard = async (ctx: any, next: any) => {
  const header = ctx.request?.headers?.get?.("authorization");
  if (!header?.startsWith("Bearer "))
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
    });

  const token = header.split(" ")[1];

  try {
    const user = jwt.verify(token, config.JWT_SECRET) as any;

    (ctx as any).user = user;

    const result = await next();

    return result;
  } catch (err) {
    console.log("❌ JWT Verification failed:", err);
    return new Response(JSON.stringify({ error: "Invalid token" }), {
      status: 403,
    });
  }
};
