import type { Metadata } from "next";
import { SignUp } from "@clerk/nextjs";
import { Suspense } from "react";
import { authAppearance } from "@/components/auth/clerk-appearance";
import { ClerkFormSkeleton } from "@/components/auth/clerk-form-skeleton";

export const metadata: Metadata = {
  title: "تۆماربوون",
};

/** Clerk sign-up (email is verified with a code). Afterwards users finish their profile at /onboarding. */
export default function RegisterPage() {
  return (
    <Suspense fallback={<ClerkFormSkeleton />}>
      <SignUp routing="path" path="/register" signInUrl="/login" appearance={authAppearance} />
    </Suspense>
  );
}
