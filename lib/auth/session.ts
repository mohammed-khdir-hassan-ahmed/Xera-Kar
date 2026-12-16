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

export function isSuperAdminEmail(email: string): boolean {
  const raw = process.env.SUPER_ADMIN_EMAILS ?? "";
  if (!raw.trim()) return false;
  const target = email.trim().toLowerCase();
  return raw
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
    .includes(target);
}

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
  /** App user, or null when signed out / not onboarded yet / blocked. */
  user: SessionUser | null;
  /** True when the app account exists but was blocked by Super Admin. */
  blocked?: boolean;
}

/**
 * Resolve the signed-in person. Deduplicated per request.
 * Reads request data (Clerk session), so callers must render inside <Suspense>.
 */
export const getAuthState = cache(async (): Promise<AuthState> => {
  const { userId } = await auth();
  if (!userId) return { clerkId: null, user: null };

  let [row] = await db.select(userColumns).from(users).where(eq(users.clerkId, userId)).limit(1);

  // First sign-in with Clerk: link to an existing account with the same *verified* email
  // (this also auto-links technicians pre-created by Super Admin when they first log in!).
  if (!row) {
    const clerkUser = await currentUser();
    const primary = clerkUser?.emailAddresses.find((e) => e.id === clerkUser.primaryEmailAddressId);
    if (primary && primary.verification?.status === "verified") {
      [row] = await db
        .update(users)
        .set({
          clerkId: userId,
          emailVerifiedAt: sql`coalesce(${users.emailVerifiedAt}, now())`,
          avatarUrl: sql`coalesce(${users.avatarUrl}, ${clerkUser?.hasImage ? clerkUser.imageUrl : null})`,
        })
        .where(and(sql`lower(${users.email}) = ${primary.emailAddress.toLowerCase()}`, isNull(users.clerkId)))
        .returning(userColumns);
    }
  }

  if (!row) return { clerkId: userId, user: null };
  if (!row.isActive) return { clerkId: userId, user: null, blocked: true };

  // Auto-promote configured Super Admin emails if needed.
  if (row.role !== "ADMIN" && isSuperAdminEmail(row.email)) {
    const [promoted] = await db
      .update(users)
      .set({ role: "ADMIN" })
      .where(eq(users.id, row.id))
      .returning(userColumns);
    if (promoted) row = promoted;
  }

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
 * - Signed out            -> /login?redirect_url=<returnTo>
 * - Signed in, no profile -> /onboarding
 * - Wrong role            -> that user's own dashboard
 */
export async function requireUser(roles?: UserRole[], returnTo = "/dashboard"): Promise<SessionUser> {
  const { clerkId, user, blocked } = await getAuthState();
  if (!clerkId) redirect(`/login?redirect_url=${encodeURIComponent(returnTo)}`);
  if (blocked) redirect("/?blocked=1");
  if (!user) redirect(`/onboarding?redirect_url=${encodeURIComponent(returnTo)}`);
  if (roles && !roles.includes(user.role)) redirect(dashboardPathFor(user.role));
  return user;
}

/** Only allow same-site relative paths as post-login redirects. */
export function safeNextPath(next: unknown): string | null {
  if (typeof next !== "string" || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return null;
  return next;
}
