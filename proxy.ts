import { clerkMiddleware } from "@clerk/nextjs/server";

/**
 * Clerk runs on every request so `auth()` works in Server Components and
 * Server Actions. Page-level access rules live in `requireUser()` (lib/auth/session.ts).
 * (Next.js 16 renamed `middleware.ts` to `proxy.ts`.)
 *
 * In local development, allow up to 10 minutes of system clock skew so Clerk's
 * 60-second session JWT doesn't enter a `/login` <-> `/dashboard` redirect loop
 * if the developer's OS clock is a few minutes ahead or behind real UTC.
 */
export default clerkMiddleware(
  process.env.NODE_ENV === "development" ? { clockSkewInMs: 10 * 60 * 1000 } : undefined,
);

export const config = {
  matcher: [
    // Skip Next.js internals and static files, unless found in search params
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
