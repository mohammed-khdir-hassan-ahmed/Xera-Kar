import "server-only";

import { auth, currentUser } from "@clerk/nextjs/server";
import { and, eq, isNull, sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import { cache } from "react";
import { dashboardPathFor } from "@/lib/constants";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import type { SessionUser, UserRole } from "@/lib/types";

/**
 * Authentication is handled by Clerk (sign-in, sign-up, email OTP codes,
 * Google, sessions). Our own `users` table keeps the app data — role, phone,
 * bookings — and is linked to the Clerk account through `users.clerk_id`.
 */

const userColumns = {
  id: users.id,
  fullName: users.fullName,
  email: users.email,
  phone: users.phone,
  role: users.role,
  avatarUrl: users.avatarUrl,
  isActive: users.isActive,
} as const;

export interface AuthState {
  /** Clerk user id, or null when signed out. */
  clerkId: string | null;
  /** App user, or null when signed out / not onboarded yet. */
  user: SessionUser | null;
}

/**
 * Resolve the signed-in person. Deduplicated per request.
 * Reads request data (Clerk session), so callers must render inside <Suspense>.
 */
export const getAuthState = cache(async (): Promise<AuthState> => {
  const { userId } = await auth();
  if (!userId) return { clerkId: null, user: null };

  let [row] = await db.select(userColumns).from(users).where(eq(users.clerkId, userId)).limit(1);

  // First sign-in with Clerk: link to an existing account with the same *verified* email.
  if (!row) {
    const clerkUser = await currentUser();
    const primary = clerkUser?.emailAddresses.find((e) => e.id === clerkUser.primaryEmailAddressId);
    if (primary && primary.verification?.status === "verified") {
      [row] = await db
        .update(users)
        .set({ clerkId: userId, emailVerifiedAt: sql`coalesce(${users.emailVerifiedAt}, now())` })
        .where(and(sql`lower(${users.email}) = ${primary.emailAddress.toLowerCase()}`, isNull(users.clerkId)))
        .returning(userColumns);
    }
  }

  if (!row || !row.isActive) return { clerkId: userId, user: null };
  const { isActive: _isActive, ...user } = row;
  void _isActive;
  return { clerkId: userId, user };
});

/** The signed-in, onboarded app user — or null. */
export async function getCurrentUser(): Promise<SessionUser | null> {
  return (await getAuthState()).user;
}

/**
 * Require a signed-in, onboarded user (optionally with one of `roles`).
 * - Signed out           -> /login?redirect_url=<returnTo>
 * - Signed in, no profile -> /onboarding
 * - Wrong role           -> that user's own dashboard
 */
export async function requireUser(roles?: UserRole[], returnTo = "/dashboard"): Promise<SessionUser> {
  const { clerkId, user } = await getAuthState();
  if (!clerkId) redirect(`/login?redirect_url=${encodeURIComponent(returnTo)}`);
  if (!user) redirect(`/onboarding?redirect_url=${encodeURIComponent(returnTo)}`);
  if (roles && !roles.includes(user.role)) redirect(dashboardPathFor(user.role));
  return user;
}

/** Only allow same-site relative paths as post-login redirects. */
export function safeNextPath(next: unknown): string | null {
  if (typeof next !== "string" || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return null;
  return next;
}
