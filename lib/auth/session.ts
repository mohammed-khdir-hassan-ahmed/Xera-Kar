import "server-only";

import { createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { auth, currentUser } from "@clerk/nextjs/server";
import { and, eq, gt, isNull, sql } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { dashboardPathFor } from "@/lib/constants";
import { db } from "@/lib/db";
import { sessions, users } from "@/lib/db/schema";
import { normalizeIraqPhone } from "@/lib/phone";
import type { SessionUser, UserRole } from "@/lib/types";

export const SESSION_COOKIE_NAME = process.env.AUTH_COOKIE_NAME || "dispatch_session";
const PENDING_REG_COOKIE = "dispatch_pending_reg";
const SESSION_TTL_SECONDS = 30 * 24 * 60 * 60; // 30 days
const PENDING_REG_TTL_SECONDS = 15 * 60; // 15 minutes

function sessionSecret(): string {
  return process.env.AUTH_SESSION_SECRET || process.env.DATABASE_URL || "xerakar-dev-session-secret";
}

export function hashSecretValue(value: string): string {
  return createHmac("sha256", sessionSecret()).update(value).digest("hex");
}

export function generateOtpCode(): string {
  return String(randomInt(100000, 1000000));
}

export function safeEqualHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
}

export function isSuperAdminPhone(phone: string): boolean {
  const configured = normalizeIraqPhone(process.env.SUPER_ADMIN_PHONE ?? "");
  const target = normalizeIraqPhone(phone);
  return Boolean(configured && target && configured === target);
}

export async function createSessionForUser(
  userId: string,
  meta?: { userAgent?: string | null; ipAddress?: string | null },
) {
  const rawToken = randomBytes(32).toString("hex");
  const tokenHash = hashSecretValue(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000);

  await db.insert(sessions).values({
    userId,
    tokenHash,
    expiresAt,
    userAgent: meta?.userAgent?.slice(0, 500) ?? null,
    ipAddress: meta?.ipAddress?.slice(0, 64) ?? null,
  });

  const jar = await cookies();
  jar.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function destroyCurrentSession() {
  const jar = await cookies();
  const rawToken = jar.get(SESSION_COOKIE_NAME)?.value;
  if (rawToken) {
    const tokenHash = hashSecretValue(rawToken);
    await db.delete(sessions).where(eq(sessions.tokenHash, tokenHash));
  }
  jar.delete(SESSION_COOKIE_NAME);
  jar.delete(PENDING_REG_COOKIE);
}

export async function setPendingRegistrationCookie(normalizedPhone: string) {
  const exp = Math.floor(Date.now() / 1000) + PENDING_REG_TTL_SECONDS;
  const payload = Buffer.from(JSON.stringify({ phone: normalizedPhone, exp })).toString("base64url");
  const sig = hashSecretValue(payload);
  const jar = await cookies();
  jar.set(PENDING_REG_COOKIE, `${payload}.${sig}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: PENDING_REG_TTL_SECONDS,
  });
}

export async function getPendingRegistrationPhone(): Promise<string | null> {
  const jar = await cookies();
  const token = jar.get(PENDING_REG_COOKIE)?.value;
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!safeEqualHex(sig, hashSecretValue(payload))) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      phone?: string;
      exp?: number;
    };
    if (!parsed.phone || !parsed.exp || parsed.exp * 1000 < Date.now()) return null;
    return parsed.phone;
  } catch {
    return null;
  }
}

export async function clearPendingRegistrationCookie() {
  const jar = await cookies();
  jar.delete(PENDING_REG_COOKIE);
}

export interface AuthState {
  /** Session user id when signed in, or null when signed out. */
  clerkId: string | null;
  /** App user, or null when signed out / blocked. */
  user: SessionUser | null;
  /** True when the app account exists but was blocked. */
  blocked?: boolean;
}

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

/**
 * Resolves the signed-in user from EITHER:
 * 1) Custom WhatsApp OTP HttpOnly cookie (`dispatch_session` in `sessions` table), OR
 * 2) Clerk session (Google / Email OTP).
 * Deduplicated per request.
 */
export const getAuthState = cache(async (): Promise<AuthState> => {
  const userCols = {
    id: users.id,
    fullName: users.fullName,
    email: users.email,
    phone: users.phone,
    role: users.role,
    avatarUrl: users.avatarUrl,
    isActive: users.isActive,
  };

  // 1. Check Custom WhatsApp OTP session cookie first
  const jar = await cookies();
  const rawToken = jar.get(SESSION_COOKIE_NAME)?.value;
  if (rawToken) {
    const tokenHash = hashSecretValue(rawToken);
    const [row] = await db
      .select(userCols)
      .from(sessions)
      .innerJoin(users, eq(users.id, sessions.userId))
      .where(and(eq(sessions.tokenHash, tokenHash), gt(sessions.expiresAt, sql`now()`)))
      .limit(1);

    if (row) {
      if (!row.isActive) return { clerkId: row.id, user: null, blocked: true };
      let current = row;
      if (current.role !== "SUPER_ADMIN" && isSuperAdminPhone(current.phone)) {
        const [promoted] = await db
          .update(users)
          .set({ role: "SUPER_ADMIN" })
          .where(eq(users.id, current.id))
          .returning(userCols);
        if (promoted) current = promoted;
      }
      const { isActive: _a, ...user } = current;
      void _a;
      return { clerkId: user.id, user };
    }
  }

  // 2. Fallback to Clerk session (Google / Email OTP)
  const { userId: clerkId } = await auth();
  if (!clerkId) return { clerkId: null, user: null };

  let [clerkRow] = await db.select(userCols).from(users).where(eq(users.clerkId, clerkId)).limit(1);

  if (!clerkRow) {
    const clerkUser = await currentUser();
    const primary = clerkUser?.emailAddresses.find((e) => e.id === clerkUser.primaryEmailAddressId);
    if (primary && primary.verification?.status === "verified") {
      [clerkRow] = await db
        .update(users)
        .set({
          clerkId,
          emailVerifiedAt: sql`coalesce(${users.emailVerifiedAt}, now())`,
          avatarUrl: sql`coalesce(${users.avatarUrl}, ${clerkUser?.hasImage ? clerkUser.imageUrl : null})`,
        })
        .where(and(sql`lower(${users.email}) = ${primary.emailAddress.toLowerCase()}`, isNull(users.clerkId)))
        .returning(userCols);
    }
  }

  if (!clerkRow) return { clerkId, user: null };
  if (!clerkRow.isActive) return { clerkId, user: null, blocked: true };

  if (clerkRow.role !== "ADMIN" && clerkRow.role !== "SUPER_ADMIN" && isSuperAdminEmail(clerkRow.email)) {
    const [promoted] = await db
      .update(users)
      .set({ role: "SUPER_ADMIN" })
      .where(eq(users.id, clerkRow.id))
      .returning(userCols);
    if (promoted) clerkRow = promoted;
  }

  const { isActive: _b, ...user } = clerkRow;
  void _b;
  return { clerkId, user };
});

/** The signed-in app user — or null. */
export async function getCurrentUser(): Promise<SessionUser | null> {
  return (await getAuthState()).user;
}

/**
 * Require a signed-in user (optionally with one of `roles`).
 * - Signed in via Clerk without profile -> /onboarding?redirect_url=<returnTo>
 * - Signed out                          -> /login?redirect_url=<returnTo>
 * - Blocked                             -> /?blocked=1
 * - Wrong role                          -> that user's own dashboard
 */
export async function requireUser(roles?: UserRole[], returnTo = "/dashboard"): Promise<SessionUser> {
  const { clerkId, user, blocked } = await getAuthState();
  if (blocked) redirect("/?blocked=1");
  if (!user && clerkId) redirect(`/onboarding?redirect_url=${encodeURIComponent(returnTo)}`);
  if (!user) redirect(`/login?redirect_url=${encodeURIComponent(returnTo)}`);
  if (roles && !roles.includes(user.role)) redirect(dashboardPathFor(user.role));
  return user;
}

/** Alias for role-guarded Server Components / API checks. */
export async function requireRole(allowedRoles: UserRole[], returnTo = "/dashboard"): Promise<SessionUser> {
  return requireUser(allowedRoles, returnTo);
}

/** Only allow same-site relative paths as post-login redirects. */
export function safeNextPath(next: unknown): string | null {
  if (typeof next !== "string" || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return null;
  return next;
}
