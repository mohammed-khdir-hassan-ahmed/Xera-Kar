import { SearchX } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { Reveal } from "@/components/shared/reveal";
import { Skeleton } from "@/components/ui/skeleton";
import { TechnicianCard } from "@/components/technicians/technician-card";
import type { TechnicianView } from "@/lib/types";

export function TechnicianGrid({ technicians }: { technicians: TechnicianView[] }) {
  if (technicians.length === 0) {
    return (
      <EmptyState
        icon={SearchX}
        title="هیچ تەکنیکارێک نەدۆزرایەوە"
        description="فلتەرەکان بگۆڕە یان شارێکی تر هەڵبژێرە."
      />
    );
  }

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {technicians.map((technician, index) => (
        <Reveal key={technician.id} delay={Math.min(index, 8) * 0.05}>
          <TechnicianCard technician={technician} />
        </Reveal>
      ))}
    </div>
  );
}

export function TechnicianGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="space-y-4 rounded-xl bg-card p-5 ring-1 ring-foreground/10">
          <div className="flex items-center gap-3">
            <Skeleton className="size-14 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-1/3" />
            </div>
          </div>
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-14 w-full rounded-xl" />
          <Skeleton className="h-9 w-full" />
        </div>
      ))}
    </div>
  );
}
