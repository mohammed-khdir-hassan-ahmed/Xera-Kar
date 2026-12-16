import type { Metadata } from "next";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { OnboardingForm } from "@/components/auth/onboarding-form";
import { Skeleton } from "@/components/ui/skeleton";
import { getAuthState, safeNextPath } from "@/lib/auth/session";
import { dashboardPathFor } from "@/lib/constants";
import { getCategories } from "@/lib/data/catalog";
import { firstParam } from "@/lib/search-params";

export const metadata: Metadata = {
  title: "تەواوکردنی هەژمار",
};

export default function OnboardingPage({ searchParams }: PageProps<"/onboarding">) {
  return (
    <Suspense fallback={<OnboardingSkeleton />}>
      <OnboardingContent searchParams={searchParams} />
    </Suspense>
  );
}

async function OnboardingContent({ searchParams }: Pick<PageProps<"/onboarding">, "searchParams">) {
  const params = await searchParams;
  const next = safeNextPath(firstParam(params.redirect_url)) ?? undefined;
  const defaultRole = firstParam(params.role) === "technician" ? "TECHNICIAN" : "CUSTOMER";

  const { clerkId, user, blocked } = await getAuthState();
  if (!clerkId) redirect("/login");
  if (blocked) redirect("/?blocked=1");
  if (user) redirect(next ?? dashboardPathFor(user.role));

  const [clerkUser, categories] = await Promise.all([currentUser(), getCategories()]);
  const email = clerkUser?.emailAddresses.find((e) => e.id === clerkUser.primaryEmailAddressId)?.emailAddress ?? "";
  const name = [clerkUser?.firstName, clerkUser?.lastName].filter(Boolean).join(" ");

  return (
    <OnboardingForm
      email={email}
      defaultName={name || undefined}
      defaultRole={defaultRole}
      next={next}
      categories={categories.map(({ slug, nameKu, iconName }) => ({ slug, nameKu, iconName }))}
    />
  );
}

function OnboardingSkeleton() {
  return (
    <div className="grid w-full gap-4">
      <Skeleton className="mb-4 h-9 w-48" />
      {Array.from({ length: 4 }, (_, i) => (
        <Skeleton key={i} className="h-12 w-full rounded-xl" />
      ))}
    </div>
  );
}
