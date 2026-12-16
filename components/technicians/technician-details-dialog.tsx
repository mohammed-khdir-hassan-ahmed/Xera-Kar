import Link from "next/link";
import { BadgeCheck, Briefcase, Clock, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { CategoryIcon } from "@/components/shared/category-icon";
import { Rating } from "@/components/shared/rating";
import { AvailabilityBadge } from "@/components/shared/status-badge";
import { UserAvatar } from "@/components/shared/user-avatar";
import { formatPrice, formatPriceRange, toKuDigits } from "@/lib/format";
import type { TechnicianView } from "@/lib/types";

/** "Profile" button + dialog with the technician's full details and price list. */
export function TechnicianDetailsDialog({ technician }: { technician: TechnicianView }) {
  const facts = [
    { icon: Briefcase, label: "کاری تەواوکراو", value: toKuDigits(technician.completedJobsCount) },
    { icon: Clock, label: "ساڵانی ئەزموون", value: `${toKuDigits(technician.yearsOfExperience)} ساڵ` },
    { icon: MapPin, label: "شار", value: technician.city },
  ];

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="lg">
          پرۆفایل
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto no-scrollbar sm:max-w-lg">
        <DialogHeader className="items-center text-center sm:text-center">
          <UserAvatar name={technician.fullName} src={technician.avatarUrl} className="size-20" fallbackClassName="text-xl" />
          <DialogTitle className="mt-2 flex items-center gap-1.5 text-xl text-foreground">
            {technician.fullName}
            {technician.isVerified && <BadgeCheck className="size-5 fill-sky-500 text-white dark:text-navy" aria-label="پشتڕاستکراوە" />}
          </DialogTitle>
          <DialogDescription className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            {technician.categories.map((c) => (
              <span key={c.slug} className="inline-flex items-center gap-1">
                <CategoryIcon name={c.iconName} className="size-4 text-brand" />
                {c.nameKu}
              </span>
            ))}
          </DialogDescription>
          <div className="flex items-center gap-2 pt-1">
            <AvailabilityBadge isAvailable={technician.isAvailable} size="md" />
            <Rating rating={technician.averageRating} reviewsCount={technician.totalReviews} />
          </div>
        </DialogHeader>

        {technician.bio && <p className="text-sm leading-relaxed text-muted-foreground">{technician.bio}</p>}

        <div className="grid grid-cols-3 gap-2">
          {facts.map((fact) => (
            <div key={fact.label} className="rounded-xl bg-muted/70 p-3 text-center">
              <fact.icon className="mx-auto size-4 text-brand dark:text-[#7da0ff]" />
              <p className="mt-1 text-base font-bold text-foreground">{fact.value}</p>
              <p className="text-xs text-muted-foreground">{fact.label}</p>
            </div>
          ))}
        </div>

        {technician.serviceArea.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-sm font-medium text-foreground">ناوچەکانی کارکردن</p>
            <div className="flex flex-wrap gap-1.5">
              {technician.serviceArea.map((area) => (
                <span key={area} className="rounded-full bg-muted px-2.5 py-0.5 text-xs text-foreground ring-1 ring-border">
                  {area}
                </span>
              ))}
            </div>
          </div>
        )}

        {technician.services.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-sm font-medium text-foreground">خزمەتگوزارییەکان و نرخەکان</p>
            <ul className="divide-y rounded-xl border">
              {technician.services.map((service) => (
                <li key={service.id} className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm">
                  <span className="text-foreground">{service.titleKu}</span>
                  <span className="flex items-center gap-2">
                    <span className="font-bold whitespace-nowrap text-foreground">
                      {service.customPrice !== null
                        ? formatPrice(service.customPrice, technician.currency)
                        : formatPriceRange(service.priceMin, service.priceMax, technician.currency)}
                    </span>
                    <Button asChild size="xs" variant="outline">
                      <Link href={`/book?technician=${technician.id}&service=${service.id}`}>داواکردن</Link>
                    </Button>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex items-center justify-between rounded-xl border border-brand/20 bg-brand/8 px-4 py-3 dark:border-brand/30 dark:bg-brand/15">
          <span className="text-sm font-medium text-brand-700 dark:text-brand-100">نرخی سەردان / پشکنین</span>
          <span className="font-bold text-foreground">
            {technician.baseVisitFee > 0 ? formatPrice(technician.baseVisitFee, technician.currency) : "بێبەرامبەر"}
          </span>
        </div>

        <DialogFooter className="gap-2 sm:justify-start">
          <Button asChild size="lg" className="flex-1">
            <Link href={`/book?technician=${technician.id}`}>داواکردن لەم تەکنیکارە</Link>
          </Button>
          <DialogClose asChild>
            <Button variant="outline" size="lg">
              داخستن
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
