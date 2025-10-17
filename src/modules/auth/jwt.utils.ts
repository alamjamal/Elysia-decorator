import { jwt } from "@elysiajs/jwt";
import { SignJWT, jwtVerify } from "jose";
import { config } from "../../config/env";

/**
 * JWT Payload interface for access tokens
 */
export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
}

/**
 * JWT Payload interface for refresh tokens
 */
export interface JWTRefreshPayload {
  userId: string;
}

/**
 * Access token JWT setup (1 hour expiry)
 * Use this with: new Elysia().use(jwtAccessSetup)
 */
export const jwtAccessSetup = jwt({
  name: "jwtAccess",
  secret: config.JWT_SECRET,
  exp: "1h",
});

/**
 * Refresh token JWT setup (7 days expiry)
 * Use this with: new Elysia().use(jwtRefreshSetup)
 */
export const jwtRefreshSetup = jwt({
  name: "jwtRefresh",
  secret: config.JWT_SECRET,
  exp: "7d",
});

// Convert secret to Uint8Array for jose
const secret = new TextEncoder().encode(config.JWT_SECRET);

/**
 * Helper to sign access token (1 hour expiry)
 */
export async function signAccessToken(payload: JWTPayload): Promise<string> {
  return await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(secret);
}

/**
 * Helper to verify access token
 */
export async function verifyAccessToken(
  token: string
): Promise<JWTPayload | false> {
  try {
    const { payload } = await jwtVerify(token, secret);
    return payload as unknown as JWTPayload;
  } catch (error) {
    return false;
  }
}

/**
 * Helper to sign refresh token (7 days expiry)
 */
export async function signRefreshToken(
  payload: JWTRefreshPayload
): Promise<string> {
  return await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret);
}

/**
 * Helper to verify refresh token
 */
export async function verifyRefreshToken(
  token: string
): Promise<JWTRefreshPayload | false> {
  try {
    const { payload } = await jwtVerify(token, secret);
    return payload as unknown as JWTRefreshPayload;
  } catch (error) {
    return false;
  }
}

/**
 * Extract token from Authorization header
 * Format: "Bearer <token>"
 */
export function extractToken(authHeader?: string): string {
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new Error("Missing or invalid Authorization header");
  }
  return authHeader.substring(7); // Remove "Bearer " prefix
}
