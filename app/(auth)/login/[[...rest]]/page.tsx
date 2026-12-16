import type { Metadata } from "next";
import { SignIn } from "@clerk/nextjs";
import { Suspense } from "react";
import { authAppearance } from "@/components/auth/clerk-appearance";
import { ClerkFormSkeleton } from "@/components/auth/clerk-form-skeleton";

export const metadata: Metadata = {
  title: "چوونەژوورەوە",
};

/** Clerk sign-in: email + password / email code (OTP) / Google — configured in the Clerk Dashboard. */
export default function LoginPage() {
  return (
    // <SignIn> reads the URL, so it streams in after the prerendered shell.
    <Suspense fallback={<ClerkFormSkeleton />}>
      <SignIn routing="path" path="/login" signUpUrl="/register" appearance={authAppearance} />
    </Suspense>
  );
}
