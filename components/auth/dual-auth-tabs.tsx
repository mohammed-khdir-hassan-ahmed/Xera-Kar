"use client";

import { SignIn, SignUp } from "@clerk/nextjs";
import { authAppearance } from "@/components/auth/clerk-appearance";
import type { CategoryRef } from "@/lib/types";

interface DualAuthTabsProps {
  mode: "sign-in" | "sign-up";
  categories: CategoryRef[];
  defaultRole?: "CUSTOMER" | "TECHNICIAN";
  redirectUrl?: string;
  forceRedirectUrl?: string;
}

/**
 * Renders Clerk's SignIn / SignUp directly (Telegram UI tab hidden for now,
 * while keeping Telegram auth code intact in the codebase for future use).
 */
export function DualAuthTabs({ mode, redirectUrl, forceRedirectUrl }: DualAuthTabsProps) {
  return (
    <div className="grid w-full">
      {mode === "sign-in" ? (
        <SignIn
          appearance={authAppearance}
          routing="path"
          path="/login"
          signUpUrl="/register"
          transferable={false}
          fallbackRedirectUrl={redirectUrl ?? "/dashboard"}
        />
      ) : (
        <SignUp
          appearance={authAppearance}
          routing="path"
          path="/register"
          signInUrl="/login"
          forceRedirectUrl={forceRedirectUrl ?? "/onboarding"}
        />
      )}
    </div>
  );
}
