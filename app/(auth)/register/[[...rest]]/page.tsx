import type { Metadata } from "next";
import { Suspense } from "react";
import { DualAuthTabs } from "@/components/auth/dual-auth-tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { safeNextPath } from "@/lib/auth/session";
import { getCategories } from "@/lib/data/catalog";
import { firstParam } from "@/lib/search-params";

export const metadata: Metadata = {
  title: "دروستکردنی هەژمار",
};

export default function RegisterPage({ searchParams }: PageProps<"/register/[[...rest]]">) {
  return (
    <Suspense fallback={<AuthSkeleton />}>
      <RegisterContent searchParams={searchParams} />
    </Suspense>
  );
}

async function RegisterContent({ searchParams }: Pick<PageProps<"/register/[[...rest]]">, "searchParams">) {
  const [params, categories] = await Promise.all([searchParams, getCategories()]);
  const role = firstParam(params.role) === "technician" ? "TECHNICIAN" : "CUSTOMER";
  const next = safeNextPath(firstParam(params.redirect_url)) ?? undefined;

  const onboardingParams = new URLSearchParams();
  if (role === "TECHNICIAN") onboardingParams.set("role", "technician");
  if (next) onboardingParams.set("redirect_url", next);
  const forceRedirectUrl = `/onboarding${onboardingParams.size ? `?${onboardingParams}` : ""}`;

  return (
    <DualAuthTabs
      mode="sign-up"
      categories={categories.map(({ slug, nameKu, iconName }) => ({ slug, nameKu, iconName }))}
      defaultRole={role}
      redirectUrl={next}
      forceRedirectUrl={forceRedirectUrl}
    />
  );
}

function AuthSkeleton() {
  return (
    <div className="grid w-full gap-4">
      <Skeleton className="h-12 w-full rounded-2xl" />
      <Skeleton className="h-12 w-full rounded-2xl" />
      <Skeleton className="h-12 w-full rounded-2xl" />
    </div>
  );
}
