import { redirect } from "next/navigation";
import { auth } from "@/auth";
import type { UserRole } from "@/models/User";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  image: string;
  role: UserRole;
}

export interface AuthGuardResult {
  ok: boolean;
  status: 200 | 401 | 403;
  user?: SessionUser;
  message: string;
}

/**
 * Return the authenticated session user from Auth.js, or null for guests.
 */
export async function getCurrentUser(): Promise<SessionUser | null> {
  const session = await auth();
  if (!session?.user?.id) {
    return null;
  }

  return {
    id: session.user.id,
    name: session.user.name || "Customer",
    email: session.user.email || "",
    image: session.user.image || "",
    role: session.user.role || "USER",
  };
}

/**
 * Server Component / Layout guard: redirects guests to /login?callbackUrl=...
 */
export async function requireUser(callbackUrl: string = "/account"): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }
  return user;
}

/**
 * Server Component / Layout guard for Admin routes.
 * Redirects guests to /login?callbackUrl=/admin and returns authorized=false for non-admins.
 */
export async function requireAdminPage(
  callbackUrl: string = "/admin"
): Promise<{ authorized: true; user: SessionUser } | { authorized: false; user: SessionUser }> {
  const user = await requireUser(callbackUrl);
  if (user.role !== "ADMIN") {
    return { authorized: false, user };
  }
  return { authorized: true, user };
}

/**
 * Server Action & Route Handler guard for logged-in users (returns structured status instead of redirecting).
 */
export async function requireActionUser(): Promise<AuthGuardResult> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      ok: false,
      status: 401,
      message: "Authentication required. Please sign in to continue.",
    };
  }
  return {
    ok: true,
    status: 200,
    user,
    message: "Authenticated",
  };
}

/**
 * Server Action & Route Handler guard for ADMIN users (never trusts client-supplied role/userId).
 */
export async function requireActionAdmin(): Promise<AuthGuardResult> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      ok: false,
      status: 401,
      message: "Authentication required. Please sign in as an administrator.",
    };
  }

  if (user.role !== "ADMIN") {
    return {
      ok: false,
      status: 403,
      message: "Forbidden: Administrator privileges are required.",
    };
  }

  return {
    ok: true,
    status: 200,
    user,
    message: "Authorized",
  };
}
