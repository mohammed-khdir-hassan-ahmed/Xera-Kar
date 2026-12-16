import Link from "next/link";
import { ArrowLeft, Award, BadgeCheck, Briefcase, MapPin, Navigation } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { CategoryIcon } from "@/components/shared/category-icon";
import { Rating } from "@/components/shared/rating";
import { AvailabilityBadge } from "@/components/shared/status-badge";
import { UserAvatar } from "@/components/shared/user-avatar";
import { TechnicianDetailsDialog } from "@/components/technicians/technician-details-dialog";
import { formatPrice } from "@/lib/format";
import type { TechnicianView } from "@/lib/types";
import { cn } from "@/lib/utils";

export function bookingHref(technician: Pick<TechnicianView, "id">, serviceId?: string) {
  return `/book?technician=${technician.id}${serviceId ? `&service=${serviceId}` : ""}`;
}

interface TechnicianCardProps {
  technician: TechnicianView;
  className?: string;
}

/** Modern marketplace card showing specialties, visit fee, service area, experience, rating and availability. */
export function TechnicianCard({ technician, className }: TechnicianCardProps) {
  const primary = technician.categories[0];
  const busy = !technician.isAvailable;

  return (
    <Card
      className={cn(
        "group h-full gap-0 rounded-3xl border border-border/80 bg-white py-0 ring-0 transition-all duration-300 hover:-translate-y-1 hover:border-brand/40 hover:shadow-xl hover:shadow-black/5 dark:border-white/12 dark:bg-zinc-950 dark:hover:shadow-black/60",
        className,
      )}
    >
      <CardContent className="flex flex-1 flex-col gap-4 p-5">
        <div className="flex items-start gap-3">
          <div className="relative">
            <UserAvatar name={technician.fullName} src={technician.avatarUrl} className="size-14 ring-2 ring-border/60 dark:ring-white/10" />
            <span
              className={cn(
                "absolute -bottom-0.5 -end-0.5 size-3.5 rounded-full border-2 border-white dark:border-zinc-950",
                busy ? "bg-rose-500" : "bg-emerald-500",
              )}
              aria-hidden
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1">
              <h3 className="truncate text-base font-bold text-foreground">{technician.fullName}</h3>
              {technician.isVerified && (
                <BadgeCheck className="size-4 shrink-0 fill-sky-500 text-white dark:text-zinc-950" aria-label="پشتڕاستکراوە" />
              )}
            </div>
            {primary && (
              <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <CategoryIcon name={primary.iconName} className="size-3.5 text-brand dark:text-[#7da0ff]" />
                <span className="truncate">{technician.categories.map((c) => c.nameKu).join("، ")}</span>
              </p>
            )}
          </div>
          <AvailabilityBadge isAvailable={technician.isAvailable} />
        </div>

        {technician.bio && (
          <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{technician.bio}</p>
        )}

        <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs font-medium">
          <Rating rating={technician.averageRating} reviewsCount={technician.totalReviews} className="col-span-2" />
          <span className="inline-flex items-center gap-1.5 text-muted-foreground">
            <MapPin className="size-3.5 text-brand dark:text-[#7da0ff]" />
            <span className="truncate">{technician.city}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-muted-foreground tabular-nums">
            <Briefcase className="size-3.5 text-brand dark:text-[#7da0ff]" />
            {technician.completedJobsCount} کار
          </span>
          {technician.yearsOfExperience > 0 && (
            <span className="inline-flex items-center gap-1.5 text-muted-foreground tabular-nums">
              <Award className="size-3.5 text-brand dark:text-[#7da0ff]" />
              {technician.yearsOfExperience} ساڵ ئەزموون
            </span>
          )}
          {technician.serviceArea.length > 0 && (
            <span className="col-span-2 inline-flex items-center gap-1.5 text-muted-foreground">
              <Navigation className="size-3.5 text-brand dark:text-[#7da0ff]" />
              <span className="truncate">{technician.serviceArea.join("، ")}</span>
            </span>
          )}
        </div>

        {technician.services.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {technician.services.slice(0, 2).map((s) => (
              <span
                key={s.id}
                className="max-w-full truncate rounded-full border border-border/70 bg-muted/50 px-2.5 py-0.5 text-[11px] text-muted-foreground dark:border-white/10 dark:bg-zinc-900"
              >
                {s.titleKu}
              </span>
            ))}
            {technician.services.length > 2 && (
              <span className="rounded-full border border-border/70 bg-muted/50 px-2 py-0.5 text-[11px] font-semibold text-muted-foreground tabular-nums dark:border-white/10 dark:bg-zinc-900">
                +{technician.services.length - 2}
              </span>
            )}
          </div>
        )}

        <div className="mt-auto flex items-center justify-between rounded-2xl border border-border/70 bg-muted/50 px-3.5 py-2.5 dark:border-white/10 dark:bg-zinc-900">
          <span className="text-xs text-muted-foreground">نرخی سەردان / پشکنین</span>
          <span className="text-base font-bold text-foreground tabular-nums">
            {technician.baseVisitFee > 0 ? formatPrice(technician.baseVisitFee, technician.currency) : "بێبەرامبەر"}
          </span>
        </div>
      </CardContent>

      <CardFooter className="gap-2 bg-transparent p-4 pt-0">
        <div className="grid w-full grid-cols-[1fr_auto] gap-2 border-t border-border/70 pt-3.5 dark:border-white/10">
          <Button asChild size="lg" variant={busy ? "outline" : "default"} className="rounded-xl">
            <Link href={bookingHref(technician)}>
              {busy ? "داواکردن بۆ دواتر" : "داواکردنی ئێستا"}
              <ArrowLeft className="size-4" />
            </Link>
          </Button>
          <TechnicianDetailsDialog technician={technician} />
        </div>
      </CardFooter>
    </Card>
  );
}
