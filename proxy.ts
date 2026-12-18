import { clerkMiddleware } from "@clerk/nextjs/server";

const isDev = process.env.NODE_ENV !== "production";

/**
 * Clerk middleware runs on all requests so Clerk (Google/Email) sessions work,
 * while custom WhatsApp OTP (`dispatch_session` cookie) sessions are also resolved
 * seamlessly in `lib/auth/session.ts`.
 */
export default clerkMiddleware(() => {}, isDev ? { clockSkewInMs: 10 * 60 * 1000 } : undefined);

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
