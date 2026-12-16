import Link from "next/link";
import { BadgeCheck, Briefcase, MapPin, Navigation } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { CategoryIcon } from "@/components/shared/category-icon";
import { Rating } from "@/components/shared/rating";
import { AvailabilityBadge } from "@/components/shared/status-badge";
import { UserAvatar } from "@/components/shared/user-avatar";
import { TechnicianDetailsDialog } from "@/components/technicians/technician-details-dialog";
import { formatPrice, toKuDigits } from "@/lib/format";
import type { TechnicianView } from "@/lib/types";
import { cn } from "@/lib/utils";

export function bookingHref(technician: Pick<TechnicianView, "id">, serviceId?: string) {
  return `/book?technician=${technician.id}${serviceId ? `&service=${serviceId}` : ""}`;
}

interface TechnicianCardProps {
  technician: TechnicianView;
  className?: string;
}

/** Card showing a technician's specialties, visit fee, area, rating and availability. */
export function TechnicianCard({ technician, className }: TechnicianCardProps) {
  const primary = technician.categories[0];
  const busy = !technician.isAvailable;

  return (
    <Card
      className={cn(
        "group h-full gap-0 py-0 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-navy/5 hover:ring-brand/30 dark:bg-navy-800/70 dark:hover:shadow-black/30",
        className,
      )}
    >
      <CardContent className="flex flex-1 flex-col gap-4 p-5">
        <div className="flex items-start gap-3">
          <div className="relative">
            <UserAvatar name={technician.fullName} src={technician.avatarUrl} className="size-14" />
            <span
              className={cn(
                "absolute -bottom-0.5 -end-0.5 size-3.5 rounded-full border-2 border-card",
                busy ? "bg-rose-500" : "bg-emerald-500",
              )}
              aria-hidden
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1">
              <h3 className="truncate text-base font-bold text-foreground">{technician.fullName}</h3>
              {technician.isVerified && (
                <BadgeCheck className="size-4 shrink-0 fill-sky-500 text-white dark:text-navy" aria-label="پشتڕاستکراوە" />
              )}
            </div>
            {primary && (
              <p className="mt-0.5 inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                <CategoryIcon name={primary.iconName} className="size-4 text-brand" />
                {technician.categories.map((c) => c.nameKu).join("، ")}
              </p>
            )}
          </div>
          <AvailabilityBadge isAvailable={technician.isAvailable} />
        </div>

        {technician.bio && (
          <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">{technician.bio}</p>
        )}

        <div className="grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
          <Rating rating={technician.averageRating} reviewsCount={technician.totalReviews} className="col-span-2" />
          <span className="inline-flex items-center gap-1.5 text-muted-foreground">
            <MapPin className="size-4 text-brand dark:text-[#7da0ff]" />
            <span className="truncate">{technician.city}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-muted-foreground">
            <Briefcase className="size-4 text-brand dark:text-[#7da0ff]" />
            {toKuDigits(technician.completedJobsCount)} کار
          </span>
          {technician.serviceArea.length > 0 && (
            <span className="col-span-2 inline-flex items-center gap-1.5 text-muted-foreground">
              <Navigation className="size-4 text-brand dark:text-[#7da0ff]" />
              <span className="truncate">{technician.serviceArea.join("، ")}</span>
            </span>
          )}
        </div>

        <div className="mt-auto rounded-xl bg-muted/70 px-3 py-2.5 dark:bg-navy/70">
          <p className="text-xs text-muted-foreground">نرخی سەردان / پشکنین</p>
          <p className="text-lg font-bold text-foreground">
            {technician.baseVisitFee > 0 ? formatPrice(technician.baseVisitFee, technician.currency) : "بێبەرامبەر"}
          </p>
        </div>
      </CardContent>

      <CardFooter className="gap-2 bg-transparent p-4 pt-0">
        <div className="grid w-full grid-cols-[1fr_auto] gap-2 border-t pt-4">
          <Button asChild size="lg" variant={busy ? "outline" : "default"}>
            <Link href={bookingHref(technician)}>{busy ? "داواکردن بۆ دواتر" : "داواکردنی ئێستا"}</Link>
          </Button>
          <TechnicianDetailsDialog technician={technician} />
        </div>
      </CardFooter>
    </Card>
  );
}
