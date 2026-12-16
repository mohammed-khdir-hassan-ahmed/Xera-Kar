import { Skeleton } from "@/components/ui/skeleton";

/** Placeholder shown while Clerk's sign-in / sign-up form loads. */
export function ClerkFormSkeleton() {
  return (
    <div className="grid w-full gap-4" aria-busy>
      <Skeleton className="h-9 w-48" />
      <Skeleton className="mb-2 h-4 w-64" />
      <Skeleton className="h-12 w-full rounded-xl" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-12 w-full rounded-xl" />
      <Skeleton className="h-12 w-full rounded-xl" />
    </div>
  );
}
