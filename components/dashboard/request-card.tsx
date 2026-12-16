import { CalendarClock, MapPin, Phone, Receipt, Siren, Star, UserRound } from "lucide-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { CategoryIcon } from "@/components/shared/category-icon";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatDateTime, formatPrice, toKuDigits } from "@/lib/format";
import type { BookingView } from "@/lib/types";
import { cn } from "@/lib/utils";

interface RequestCardProps {
  booking: BookingView;
  /** Whose dashboard this card is shown on — decides which contact person is displayed. */
  perspective: "customer" | "technician" | "admin";
  /** Buttons rendered in the card footer (accept / reject / track …). */
  actions?: React.ReactNode;
  className?: string;
}

export function RequestCard({ booking, perspective, actions, className }: RequestCardProps) {
  const isEmergency = booking.urgencyLevel === "EMERGENCY";
  const price = booking.finalPrice ?? booking.quotedPrice;

  return (
    <Card
      className={cn(
        "gap-0 py-0 transition-shadow hover:shadow-md",
        booking.status === "PENDING" && perspective === "technician" && "ring-brand-100",
        className,
      )}
    >
      <CardContent className="grid gap-4 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand ring-1 ring-brand-100">
              <CategoryIcon name={booking.service.category.iconName} className="size-5" />
            </span>
            <div>
              <p className="font-bold text-navy">{booking.service.titleKu}</p>
              <p className="text-xs text-muted-foreground">
                <span dir="ltr" className="font-mono">
                  #{booking.bookingCode}
                </span>{" "}
                · {booking.service.category.nameKu} · {formatDateTime(booking.createdAt)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isEmergency && (
              <span className="inline-flex items-center gap-1 rounded-full bg-brand px-2 py-0.5 text-xs font-medium text-white">
                <Siren className="size-3" />
                فریاگوزاری
              </span>
            )}
            <StatusBadge status={booking.status} />
          </div>
        </div>

        <p className="text-sm leading-relaxed text-navy-700">{booking.problemDescription}</p>

        <dl className="grid gap-2 text-sm sm:grid-cols-2">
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
              {perspective === "technician" && booking.status !== "PENDING" && (
                <InfoRow icon={Phone} label="مۆبایل" value={booking.customer.phone} ltr href={`tel:${booking.customer.phone}`} />
              )}
            </>
          )}
          {perspective !== "technician" && (
            <InfoRow
              icon={UserRound}
              label="تەکنیکار"
              value={booking.technician?.fullName ?? "چاوەڕێی قبوڵکردن لەلایەن تەکنیکارێک"}
            />
          )}
        </dl>

        {booking.cancellationReason && (booking.status === "CANCELLED" || booking.status === "REJECTED") && (
          <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-800">هۆکار: {booking.cancellationReason}</p>
        )}

        {booking.review && (
          <div className="flex items-start gap-2 rounded-lg bg-brand-50 px-3 py-2 text-xs text-brand-700">
            <span className="flex shrink-0 items-center gap-0.5 font-bold">
              <Star className="size-3.5 fill-brand text-brand" />
              {toKuDigits(booking.review.rating)}
            </span>
            {booking.review.comment && <span>«{booking.review.comment}»</span>}
          </div>
        )}
      </CardContent>

      {actions && <CardFooter className="flex-wrap justify-end gap-2 bg-muted/40 px-5 py-3">{actions}</CardFooter>}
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
    <div className={cn("flex min-w-0 items-center gap-2", className)}>
      <Icon className="size-4 shrink-0 text-navy-600" />
      <dt className="shrink-0 text-muted-foreground">{label}:</dt>
      <dd className="truncate font-medium text-navy" dir={ltr ? "ltr" : undefined}>
        {href ? (
          <a href={href} className="hover:text-brand-700 hover:underline">
            {value}
          </a>
        ) : (
          value
        )}
      </dd>
    </div>
  );
}
