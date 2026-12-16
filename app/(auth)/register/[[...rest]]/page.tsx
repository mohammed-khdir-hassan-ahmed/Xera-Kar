import type { Metadata } from "next";
import { SignUp } from "@clerk/nextjs";
import { Suspense } from "react";
import { authAppearance } from "@/components/auth/clerk-appearance";
import { ClerkFormSkeleton } from "@/components/auth/clerk-form-skeleton";
import { firstParam } from "@/lib/search-params";

export const metadata: Metadata = {
  title: "تۆماربوون",
};

/** Clerk sign-up (email is verified with a code). Afterwards users finish their profile at /onboarding. */
export default function RegisterPage({ searchParams }: PageProps<"/register/[[...rest]]">) {
  return (
    <Suspense fallback={<ClerkFormSkeleton />}>
      <RegisterForm searchParams={searchParams} />
    </Suspense>
  );
}

async function RegisterForm({ searchParams }: Pick<PageProps<"/register/[[...rest]]">, "searchParams">) {
  const params = await searchParams;
  const role = firstParam(params.role);
  const redirectUrl = firstParam(params.redirect_url);

  const onboardingQuery = new URLSearchParams();
  if (role === "technician") onboardingQuery.set("role", "technician");
  if (redirectUrl) onboardingQuery.set("redirect_url", redirectUrl);
  const fallback = `/onboarding${onboardingQuery.size ? `?${onboardingQuery}` : ""}`;

  return (
    <SignUp
      routing="path"
      path="/register"
      signInUrl="/login"
      fallbackRedirectUrl={fallback}
      appearance={authAppearance}
    />
  );
}
