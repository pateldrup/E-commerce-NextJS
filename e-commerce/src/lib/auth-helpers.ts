import { redirect } from "next/navigation";
import { auth } from "@/auth";
import type { UserRole } from "@/types";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
}

export class AuthRequiredError extends Error {
  readonly status = 401;
  constructor(message = "Authentication required") {
    super(message);
    this.name = "AuthRequiredError";
  }
}

export class ForbiddenError extends Error {
  readonly status = 403;
  constructor(message = "Admin access required") {
    super(message);
    this.name = "ForbiddenError";
  }
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await auth();
  if (!session?.user?.id) {
    return null;
  }
  return {
    id: session.user.id,
    name: session.user.name ?? "User",
    email: session.user.email ?? "",
    image: session.user.image ?? null,
    role: session.user.role ?? "USER",
  };
}

/**
 * Page-level guard: redirects unauthenticated visitors to `/login?callbackUrl=...`.
 */
export async function requireUserPage(callbackUrl = "/"): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) {
    redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }
  return user;
}

/**
 * Page-level admin guard: redirects guests to login and returns `{ authorized: false }`
 * for non-admin users so the layout can render an Access Denied UI.
 */
export async function requireAdminPage(
  callbackUrl = "/admin"
): Promise<{ authorized: true; user: SessionUser } | { authorized: false; user: SessionUser }> {
  const user = await requireUserPage(callbackUrl);
  if (user.role !== "ADMIN") {
    return { authorized: false, user };
  }
  return { authorized: true, user };
}

/**
 * Server Action / Route Handler guard: throws AuthRequiredError (401) if not logged in.
 */
export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) {
    throw new AuthRequiredError();
  }
  return user;
}

/**
 * Server Action / Route Handler admin guard: throws AuthRequiredError (401) or ForbiddenError (403).
 */
export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireUser();
  if (user.role !== "ADMIN") {
    throw new ForbiddenError();
  }
  return user;
}

/** Safe non-throwing variant for Server Actions and Route Handlers. */
export async function requireUserSession(): Promise<
  { ok: true; user: SessionUser } | { ok: false; status: 401; message: string }
> {
  const user = await getSessionUser();
  if (!user) {
    return { ok: false, status: 401, message: "Please sign in to continue." };
  }
  return { ok: true, user };
}

/** Safe non-throwing admin variant for Server Actions and Route Handlers. */
export async function requireAdminSession(): Promise<
  | { ok: true; user: SessionUser }
  | { ok: false; status: 401 | 403; message: string }
> {
  const res = await requireUserSession();
  if (!res.ok) return res;
  if (res.user.role !== "ADMIN") {
    return { ok: false, status: 403, message: "Forbidden: Admin access required." };
  }
  return res;
}
