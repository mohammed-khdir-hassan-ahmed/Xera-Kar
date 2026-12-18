import Link from "next/link";
import { ArrowLeft, Award, BadgeCheck, Briefcase, MapPin, Star } from "lucide-react";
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

/** Official app-grade technician marketplace card for mobile & desktop. */
export function TechnicianCard({ technician, className }: TechnicianCardProps) {
  const primary = technician.categories[0];
  const busy = !technician.isAvailable;

  return (
    <Card
      className={cn(
        "group flex h-full flex-col gap-0 overflow-hidden rounded-3xl border border-border/80 bg-white py-0 shadow-2xs ring-0 transition-all duration-300 hover:-translate-y-1 hover:border-brand/40 hover:shadow-xl hover:shadow-brand/8 dark:border-white/12 dark:bg-zinc-950 dark:hover:shadow-black/70",
        className,
      )}
    >
      <CardContent className="flex flex-1 flex-col gap-3.5 p-4 sm:p-5">
        {/* Top Row: Portrait Photo + Identity + Rating */}
        <div className="flex items-start gap-3.5">
          <Link href={`/technicians/${technician.id}`} className="relative shrink-0">
            <UserAvatar
              name={technician.fullName}
              src={technician.avatarUrl}
              className="size-16 rounded-full ring-2 ring-brand/20 shadow-sm transition-transform duration-300 group-hover:scale-[1.03] sm:size-17 dark:ring-white/15"
              fallbackClassName="rounded-full bg-brand text-base font-bold text-white"
            />
            <span
              className={cn(
                "absolute bottom-0 end-0 size-4 rounded-full border-2 border-white dark:border-zinc-950",
                busy ? "bg-rose-500" : "bg-emerald-500",
              )}
              aria-hidden
            />
          </Link>

          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="flex items-start justify-between gap-2">
              <Link href={`/technicians/${technician.id}`} className="flex min-w-0 items-center gap-1">
                <h3 className="truncate text-base font-bold text-foreground transition-colors group-hover:text-brand dark:group-hover:text-[#7da0ff]">
                  {technician.fullName}
                </h3>
                {technician.isVerified && (
                  <BadgeCheck className="size-4 shrink-0 fill-sky-500 text-white dark:text-zinc-950" aria-label="پشتڕاستکراوە" />
                )}
              </Link>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-400/15 px-2 py-0.5 text-xs font-bold text-amber-700 tabular-nums dark:text-amber-300">
                <Star className="size-3 fill-amber-400 text-amber-400" />
                {formatRating(technician.averageRating)}
              </span>
            </div>

            {primary && (
              <p className="inline-flex max-w-full items-center gap-1 rounded-full bg-brand/10 px-2.5 py-0.5 text-[11px] font-bold text-brand dark:bg-brand/20 dark:text-[#7da0ff]">
                <CategoryIcon name={primary.iconName} className="size-3 shrink-0" />
                <span className="truncate">{technician.categories.map((c) => c.nameKu).join("، ")}</span>
              </p>
            )}

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-muted-foreground tabular-nums">
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3 text-brand dark:text-[#7da0ff]" />
                {technician.city}
              </span>
              <span className="inline-flex items-center gap-1">
                <Award className="size-3 text-brand dark:text-[#7da0ff]" />
                {technician.yearsOfExperience} ساڵ
              </span>
              <span className="inline-flex items-center gap-1">
                <Briefcase className="size-3 text-emerald-600 dark:text-emerald-400" />
                {technician.completedJobsCount} کار
              </span>
            </div>
          </div>
        </div>

        {technician.bio && (
          <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">{technician.bio}</p>
        )}

        {/* Services chips */}
        {technician.services.length > 0 && (
          <div className="mt-auto flex flex-wrap gap-1.5">
            {technician.services.slice(0, 2).map((s) => (
              <span
                key={s.id}
                className="max-w-full truncate rounded-full border border-border/70 bg-muted/40 px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground dark:border-white/10 dark:bg-zinc-900"
              >
                {s.titleKu}
              </span>
            ))}
            {technician.services.length > 2 && (
              <span className="rounded-full border border-border/70 bg-muted/40 px-2 py-0.5 text-[11px] font-bold text-muted-foreground tabular-nums dark:border-white/10 dark:bg-zinc-900">
                +{technician.services.length - 2}
              </span>
            )}
          </div>
        )}
      </CardContent>

      {/* Clean Footer: Price + Status + 2 Balanced Pill Actions */}
      <CardFooter className="flex flex-col gap-3 border-t border-border/70 bg-muted/25 px-4 py-3.5 sm:px-5 dark:border-white/10 dark:bg-zinc-900/50">
        <div className="flex w-full items-center justify-between gap-2">
          <div className="flex items-baseline gap-1.5">
            <span className="text-base font-bold text-brand tabular-nums dark:text-[#7da0ff]">
              {technician.baseVisitFee > 0 ? formatPrice(technician.baseVisitFee, technician.currency) : "بێبەرامبەر"}
            </span>
            <span className="text-[11px] text-muted-foreground">/ پشکنین</span>
          </div>
          <AvailabilityBadge isAvailable={technician.isAvailable} />
        </div>

        <div className="grid w-full grid-cols-[1fr_auto] gap-2">
          <Button asChild size="lg" variant={busy ? "outline" : "default"} className="h-10 rounded-full text-xs font-bold sm:text-sm">
            <Link href={bookingHref(technician)}>
              {busy ? "داواکردن بۆ دواتر" : "داواکردنی ئێستا"}
              <ArrowLeft className="size-3.5" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="h-10 rounded-full bg-white px-4 text-xs font-semibold sm:text-sm dark:bg-zinc-950">
            <Link href={`/technicians/${technician.id}`}>پڕۆفایل</Link>
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
