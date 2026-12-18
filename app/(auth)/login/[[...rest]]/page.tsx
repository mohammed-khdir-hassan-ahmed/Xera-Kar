import type { Metadata } from "next";
import { Suspense } from "react";
import { DualAuthTabs } from "@/components/auth/dual-auth-tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { safeNextPath } from "@/lib/auth/session";
import { getCategories } from "@/lib/data/catalog";
import { firstParam } from "@/lib/search-params";

export const metadata: Metadata = {
  title: "چوونەژوورەوە",
};

export default function LoginPage({ searchParams }: PageProps<"/login/[[...rest]]">) {
  return (
    <Suspense fallback={<AuthSkeleton />}>
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginContent({ searchParams }: Pick<PageProps<"/login/[[...rest]]">, "searchParams">) {
  const [params, categories] = await Promise.all([searchParams, getCategories()]);
  const redirectUrl = safeNextPath(firstParam(params.redirect_url)) ?? undefined;

  return (
    <DualAuthTabs
      mode="sign-in"
      categories={categories.map(({ slug, nameKu, iconName }) => ({ slug, nameKu, iconName }))}
      redirectUrl={redirectUrl}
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
