import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { WhatsAppAuthFlow } from "@/components/auth/whatsapp-auth-flow";
import { Skeleton } from "@/components/ui/skeleton";
import { getCurrentUser, safeNextPath } from "@/lib/auth/session";
import { dashboardPathFor } from "@/lib/constants";
import { getCategories } from "@/lib/data/catalog";
import { firstParam } from "@/lib/search-params";

export const metadata: Metadata = {
  title: "چوونەژوورەوە بە واتسئەپ",
};

export default function AuthPage({ searchParams }: PageProps<"/auth">) {
  return (
    <Suspense fallback={<AuthSkeleton />}>
      <AuthContent searchParams={searchParams} />
    </Suspense>
  );
}

async function AuthContent({ searchParams }: Pick<PageProps<"/auth">, "searchParams">) {
  const [user, params, categories] = await Promise.all([getCurrentUser(), searchParams, getCategories()]);
  const redirectUrl = safeNextPath(firstParam(params.redirect_url)) ?? undefined;
  const defaultRole = firstParam(params.role) === "technician" ? "TECHNICIAN" : "CUSTOMER";

  if (user) {
    redirect(redirectUrl ?? dashboardPathFor(user.role));
  }

  return (
    <WhatsAppAuthFlow
      categories={categories.map(({ slug, nameKu, iconName }) => ({ slug, nameKu, iconName }))}
      defaultRole={defaultRole}
      redirectUrl={redirectUrl}
    />
  );
}

function AuthSkeleton() {
  return (
    <div className="grid w-full gap-4">
      <Skeleton className="mx-auto h-12 w-12 rounded-2xl" />
      <Skeleton className="mx-auto h-8 w-48" />
      <Skeleton className="h-12 w-full rounded-2xl" />
      <Skeleton className="h-12 w-full rounded-2xl" />
    </div>
  );
}
