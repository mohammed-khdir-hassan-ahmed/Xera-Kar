import Link from "next/link";
import { ArrowLeft, BadgeCheck, MapPin, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { CategoryIcon } from "@/components/shared/category-icon";
import { AvailabilityBadge } from "@/components/shared/status-badge";
import { UserAvatar } from "@/components/shared/user-avatar";
import { formatPrice, formatRating } from "@/lib/format";
import type { TechnicianView } from "@/lib/types";
import { cn } from "@/lib/utils";

export function bookingHref(technician: Pick<TechnicianView, "id">, serviceId?: string) {
  return `/book?technician=${technician.id}${serviceId ? `&service=${serviceId}` : ""}`;
}

interface TechnicianCardProps {
  technician: TechnicianView;
  className?: string;
}

/** Modern photo-first marketplace card for technicians. */
export function TechnicianCard({ technician, className }: TechnicianCardProps) {
  const primary = technician.categories[0];
  const busy = !technician.isAvailable;

  return (
    <Card
      className={cn(
        "group flex h-full flex-col gap-0 overflow-hidden rounded-3xl border border-border/80 bg-white py-0 ring-0 transition-all duration-300 hover:-translate-y-1 hover:border-brand/40 hover:shadow-xl hover:shadow-brand/6 dark:border-white/12 dark:bg-zinc-950 dark:hover:shadow-black/70",
        className,
      )}
    >
      {/* Top visual identity header */}
      <div className="relative bg-gradient-to-b from-brand/[0.06] via-brand/[0.02] to-transparent px-5 pt-5 pb-4 dark:from-brand/[0.16] dark:via-brand/[0.04]">
        <div className="mb-3.5 flex items-center justify-between gap-2">
          <AvailabilityBadge isAvailable={technician.isAvailable} />
          <span className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-white/90 px-2.5 py-0.5 text-xs font-bold text-foreground shadow-2xs tabular-nums dark:border-white/12 dark:bg-zinc-900">
            <Star className="size-3.5 fill-amber-400 text-amber-400" />
            <span>{formatRating(technician.averageRating)}</span>
            <span className="font-normal text-muted-foreground">({technician.totalReviews})</span>
          </span>
        </div>

        <Link href={`/technicians/${technician.id}`} className="flex items-center gap-3.5">
          <div className="relative shrink-0">
            <UserAvatar
              name={technician.fullName}
              src={technician.avatarUrl}
              className="size-16 rounded-2xl ring-2 ring-white shadow-md shadow-black/5 dark:ring-zinc-900"
              fallbackClassName="rounded-2xl bg-brand text-lg font-bold text-white"
            />
            <span
              className={cn(
                "absolute -bottom-1 -end-1 size-4 rounded-full border-2 border-white dark:border-zinc-950",
                busy ? "bg-rose-500" : "bg-emerald-500",
              )}
              aria-hidden
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h3 className="truncate text-base font-bold text-foreground transition-colors group-hover:text-brand dark:group-hover:text-[#7da0ff]">
                {technician.fullName}
              </h3>
              {technician.isVerified && (
                <BadgeCheck className="size-4.5 shrink-0 fill-sky-500 text-white dark:text-zinc-950" aria-label="پشتڕاستکراوە" />
              )}
            </div>
            {primary && (
              <p className="mt-1 inline-flex max-w-full items-center gap-1.5 rounded-full bg-brand/10 px-2.5 py-0.5 text-xs font-semibold text-brand dark:bg-brand/20 dark:text-[#7da0ff]">
                <CategoryIcon name={primary.iconName} className="size-3.5 shrink-0" />
                <span className="truncate">{technician.categories.map((c) => c.nameKu).join("، ")}</span>
              </p>
            )}
          </div>
        </Link>
      </div>

      <CardContent className="flex flex-1 flex-col gap-3.5 px-5 pt-1 pb-4">
        {technician.bio && (
          <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">{technician.bio}</p>
        )}

        {/* Clean 3-column stats strip */}
        <div className="grid grid-cols-3 divide-x divide-x-reverse divide-border/70 rounded-2xl border border-border/70 bg-muted/35 py-2.5 text-center dark:divide-white/10 dark:border-white/10 dark:bg-zinc-900/60">
          <div className="px-2">
            <p className="text-[10px] font-medium text-muted-foreground">شار</p>
            <p className="mt-0.5 truncate text-xs font-bold text-foreground">{technician.city}</p>
          </div>
          <div className="px-2">
            <p className="text-[10px] font-medium text-muted-foreground">ئەزموون</p>
            <p className="mt-0.5 text-xs font-bold text-foreground tabular-nums">{technician.yearsOfExperience} ساڵ</p>
          </div>
          <div className="px-2">
            <p className="text-[10px] font-medium text-muted-foreground">تەواوکراو</p>
            <p className="mt-0.5 text-xs font-bold text-foreground tabular-nums">{technician.completedJobsCount} کار</p>
          </div>
        </div>

        {technician.serviceArea.length > 0 && (
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin className="size-3.5 shrink-0 text-brand dark:text-[#7da0ff]" />
            <span className="truncate">{technician.serviceArea.join("، ")}</span>
          </p>
        )}

        {technician.services.length > 0 && (
          <div className="mt-auto flex flex-wrap gap-1.5 pt-1">
            {technician.services.slice(0, 2).map((s) => (
              <span
                key={s.id}
                className="max-w-full truncate rounded-full border border-border/70 bg-background px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground dark:border-white/10 dark:bg-zinc-900"
              >
                {s.titleKu}
              </span>
            ))}
            {technician.services.length > 2 && (
              <span className="rounded-full border border-border/70 bg-background px-2 py-0.5 text-[11px] font-semibold text-muted-foreground tabular-nums dark:border-white/10 dark:bg-zinc-900">
                +{technician.services.length - 2}
              </span>
            )}
          </div>
        )}
      </CardContent>

      {/* Clean footer with price + actions */}
      <CardFooter className="flex flex-col gap-3 border-t border-border/70 bg-muted/20 px-5 py-4 dark:border-white/10 dark:bg-zinc-900/40">
        <div className="flex w-full items-baseline justify-between">
          <span className="text-xs font-medium text-muted-foreground">نرخی سەردان / پشکنین</span>
          <span className="text-base font-bold text-foreground tabular-nums">
            {technician.baseVisitFee > 0 ? formatPrice(technician.baseVisitFee, technician.currency) : "بێبەرامبەر"}
          </span>
        </div>

        <div className="grid w-full grid-cols-[1fr_auto] gap-2">
          <Button asChild size="lg" variant={busy ? "outline" : "default"} className="h-10 rounded-full font-semibold">
            <Link href={bookingHref(technician)}>
              {busy ? "داواکردن بۆ دواتر" : "داواکردنی ئێستا"}
              <ArrowLeft className="size-4" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="h-10 rounded-full px-4">
            <Link href={`/technicians/${technician.id}`}>پڕۆفایل</Link>
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
