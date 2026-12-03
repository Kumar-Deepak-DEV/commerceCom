import crypto from "node:crypto";
import { cookies } from "next/headers";

/**
 * ISOLATED PLACEHOLDER ACCESS CONTROL MODULE
 *
 * This module provides a simple, server-side placeholder role check for
 * coursework demonstrations (Admin vs. Customer vs. Signed-Out).
 * It is NOT a production authentication system.
 */

export type PlaceholderRole = "admin" | "customer";

const SESSION_COOKIE_NAME = "commercecom_placeholder_session";
const FALLBACK_DEV_SECRET = "commercecom-placeholder-dev-secret";
const FALLBACK_ADMIN_API_TOKEN = "commercecom-admin-dev-token";

export interface AdminAuthResult {
  ok: boolean;
  status: 200 | 401 | 403;
  role: PlaceholderRole | null;
  message: string;
}

function getSigningSecret(): string {
  return process.env.AUTH_SECRET || FALLBACK_DEV_SECRET;
}

function getExpectedApiToken(): string {
  return process.env.ADMIN_API_TOKEN || FALLBACK_ADMIN_API_TOKEN;
}

function signRolePayload(role: PlaceholderRole): string {
  const hmac = crypto
    .createHmac("sha256", getSigningSecret())
    .update(role)
    .digest("hex");
  return `${role}.${hmac}`;
}

function verifyRoleToken(token: string | undefined): PlaceholderRole | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [role, providedSig] = parts;
  if (role !== "admin" && role !== "customer") {
    return null;
  }

  const expectedToken = signRolePayload(role);
  const expectedSig = expectedToken.split(".")[1];

  const a = Buffer.from(providedSig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  return role;
}

function timingSafeStringMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Read and verify the current placeholder role from the signed HttpOnly cookie.
 */
export async function getPlaceholderRole(): Promise<PlaceholderRole | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifyRoleToken(rawToken);
}

/**
 * Set a signed placeholder role cookie (called only from Server Actions).
 */
export async function setPlaceholderRoleCookie(role: PlaceholderRole): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, signRolePayload(role), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24,
  });
}

/**
 * Clear the placeholder role cookie.
 */
export async function clearPlaceholderRoleCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

/**
 * Verify admin authorization inside Server Actions.
 */
export async function requireAdminSession(): Promise<AdminAuthResult> {
  const role = await getPlaceholderRole();

  if (!role) {
    return {
      ok: false,
      status: 401,
      role: null,
      message: "Unauthorized: Please sign in as Admin before managing products.",
    };
  }

  if (role !== "admin") {
    return {
      ok: false,
      status: 403,
      role,
      message: "Forbidden: Customer role cannot create, edit, or delete products.",
    };
  }

  return {
    ok: true,
    status: 200,
    role: "admin",
    message: "Authorized",
  };
}

/**
 * Verify admin authorization inside API Route Handlers.
 * Validates signed HttpOnly session cookie or exact Bearer token (never trusts header presence alone).
 */
export async function verifyAdminRequest(request: Request): Promise<AdminAuthResult> {
  const authHeader = request.headers.get("authorization");

  if (authHeader !== null) {
    const match = authHeader.match(/^Bearer\s+(.+)$/i);
    if (!match || !timingSafeStringMatch(match[1].trim(), getExpectedApiToken())) {
      return {
        ok: false,
        status: 401,
        role: null,
        message: "Unauthorized: Invalid bearer credentials.",
      };
    }

    return {
      ok: true,
      status: 200,
      role: "admin",
      message: "Authorized via API token",
    };
  }

  return requireAdminSession();
}
