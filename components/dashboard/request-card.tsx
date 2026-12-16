import { CalendarClock, Check, MapPin, Phone, Receipt, Siren, Star, UserRound } from "lucide-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { CategoryIcon } from "@/components/shared/category-icon";
import { StatusBadge } from "@/components/shared/status-badge";
import { STATUS_FLOW, STATUS_META } from "@/lib/constants";
import { formatDateTime, formatPrice } from "@/lib/format";
import type { BookingView } from "@/lib/types";
import { cn } from "@/lib/utils";

interface RequestCardProps {
  booking: BookingView;
  perspective: "customer" | "technician" | "admin";
  actions?: React.ReactNode;
  className?: string;
}

export function RequestCard({ booking, perspective, actions, className }: RequestCardProps) {
  const isEmergency = booking.urgencyLevel === "EMERGENCY";
  const price = booking.finalPrice ?? booking.quotedPrice;
  const flowIndex = STATUS_FLOW.indexOf(booking.status);
  const showFlow = flowIndex !== -1;

  return (
    <Card
      className={cn(
        "gap-0 rounded-3xl border border-border/80 bg-white py-0 ring-0 transition-all hover:border-brand/35 hover:shadow-lg hover:shadow-black/5 dark:border-white/12 dark:bg-zinc-950 dark:hover:shadow-black/50",
        booking.status === "PENDING" && perspective === "technician" && "border-brand/40",
        className,
      )}
    >
      <CardContent className="grid gap-4 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-brand/10 text-brand ring-1 ring-brand/20 dark:bg-brand/20 dark:text-[#7da0ff]">
              <CategoryIcon name={booking.service.category.iconName} className="size-5" />
            </span>
            <div>
              <p className="font-bold text-foreground">{booking.service.titleKu}</p>
              <p className="text-xs text-muted-foreground tabular-nums">
                <span dir="ltr" className="font-mono font-semibold text-foreground">
                  #{booking.bookingCode}
                </span>{" "}
                · {booking.service.category.nameKu} · {formatDateTime(booking.createdAt)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isEmergency && (
              <span className="inline-flex items-center gap-1 rounded-full bg-brand px-2.5 py-0.5 text-xs font-semibold text-white">
                <Siren className="size-3" />
                فریاگوزاری
              </span>
            )}
            <StatusBadge status={booking.status} />
          </div>
        </div>

        {/* Inline compact pipeline stepper (Uber / DoorDash style live dispatch bar) */}
        {showFlow && (
          <ol className="grid grid-cols-5 gap-1 rounded-2xl bg-muted/50 px-2.5 py-2 sm:gap-1.5 sm:px-3 sm:py-2.5 dark:bg-zinc-900" aria-label="هەنگاوەکانی داواکاری">
            {STATUS_FLOW.map((step, i) => {
              const done = i < flowIndex || booking.status === "COMPLETED";
              const current = i === flowIndex && booking.status !== "COMPLETED";
              return (
                <li key={step} className="grid gap-1 text-center">
                  <span
                    className={cn(
                      "h-1.5 w-full rounded-full transition-colors",
                      done ? "bg-emerald-500" : current ? "bg-brand animate-pulse" : "bg-border dark:bg-white/15",
                    )}
                  />
                  <span
                    className={cn(
                      "inline-flex items-center justify-center gap-0.5 truncate text-[9px] sm:text-[10px]",
                      done || current ? "font-bold text-foreground" : "text-muted-foreground",
                    )}
                  >
                    {done && <Check className="size-2.5 shrink-0 text-emerald-500" />}
                    <span className="truncate">{STATUS_META[step].label}</span>
                  </span>
                </li>
              );
            })}
          </ol>
        )}

        <p className="text-sm leading-relaxed text-muted-foreground">{booking.problemDescription}</p>

        <dl className="grid gap-2 rounded-2xl border border-border/60 bg-muted/30 p-3.5 text-xs sm:grid-cols-2 dark:border-white/8 dark:bg-zinc-900/60">
          <InfoRow
            icon={MapPin}
            label="ناونیشان"
            value={`${booking.address.city}، ${booking.address.districtOrNeighborhood} — ${booking.address.addressDetails}`}
            className="sm:col-span-2"
          />
          <InfoRow
            icon={CalendarClock}
            label="کات"
            value={booking.scheduledAt ? formatDateTime(booking.scheduledAt) : "بە زووترین کات"}
          />
          {price != null && (
            <InfoRow
              icon={Receipt}
              label={booking.finalPrice != null ? "نرخی کۆتایی" : "نرخی پێشنیارکراو"}
              value={formatPrice(price, booking.currency)}
            />
          )}
          {perspective !== "customer" && (
            <>
              <InfoRow icon={UserRound} label="کڕیار" value={booking.customer.fullName} />
              {((perspective === "technician" && booking.status !== "PENDING") || perspective === "admin") && (
                <InfoRow icon={Phone} label="مۆبایل" value={booking.customer.phone} ltr href={`tel:${booking.customer.phone}`} />
              )}
            </>
          )}
          {perspective !== "technician" && (
            <InfoRow
              icon={UserRound}
              label="تەکنیکار"
              value={booking.technician?.fullName ?? "چاوەڕێی قبوڵکردن"}
            />
          )}
        </dl>

        {booking.cancellationReason && (booking.status === "CANCELLED" || booking.status === "REJECTED") && (
          <p className="rounded-xl border border-rose-500/25 bg-rose-500/10 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">
            هۆکار: {booking.cancellationReason}
          </p>
        )}

        {booking.review && (
          <div className="flex items-start gap-2 rounded-xl border border-brand/20 bg-brand/8 px-3 py-2 text-xs text-brand-700 dark:border-brand/30 dark:bg-brand/15 dark:text-brand-100">
            <span className="flex shrink-0 items-center gap-0.5 font-bold tabular-nums">
              <Star className="size-3.5 fill-amber-400 text-amber-400" />
              {booking.review.rating}.0
            </span>
            {booking.review.comment && <span>«{booking.review.comment}»</span>}
          </div>
        )}
      </CardContent>

      {actions && (
        <CardFooter className="flex-wrap justify-end gap-2 border-t border-border/70 bg-muted/30 px-5 py-3 dark:border-white/10 dark:bg-zinc-900/50">
          {actions}
        </CardFooter>
      )}
    </Card>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
  ltr,
  href,
  className,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  ltr?: boolean;
  href?: string;
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 items-center gap-1.5", className)}>
      <Icon className="size-3.5 shrink-0 text-brand dark:text-[#7da0ff]" />
      <dt className="shrink-0 text-muted-foreground">{label}:</dt>
      <dd className="truncate font-semibold text-foreground tabular-nums" dir={ltr ? "ltr" : undefined}>
        {href ? (
          <a href={href} className="text-brand hover:underline dark:text-[#7da0ff]">
            {value}
          </a>
        ) : (
          value
        )}
      </dd>
    </div>
  );
}
