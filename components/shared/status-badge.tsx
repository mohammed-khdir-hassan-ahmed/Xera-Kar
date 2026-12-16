import { Badge } from "@/components/ui/badge";
import { AVAILABILITY_META, STATUS_META } from "@/lib/constants";
import type { BookingStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

interface DotBadgeProps {
  label: string;
  className: string;
  dot: string;
  pulse?: boolean;
  size?: "sm" | "md";
}

function DotBadge({ label, className, dot, pulse, size = "sm" }: DotBadgeProps) {
  return (
    <Badge variant="outline" className={cn("gap-1.5 font-medium", size === "md" && "h-6 px-2.5 text-sm", className)}>
      <span className="relative flex size-2">
        {pulse && <span className={cn("absolute inline-flex size-full animate-ping rounded-full opacity-60", dot)} />}
        <span className={cn("relative inline-flex size-2 rounded-full", dot)} />
      </span>
      {label}
    </Badge>
  );
}

/** Coloured badge for a booking status. */
export function StatusBadge({ status, size }: { status: BookingStatus; size?: "sm" | "md" }) {
  return <DotBadge {...STATUS_META[status]} size={size} pulse={status === "ON_THE_WAY" || status === "IN_PROGRESS"} />;
}

/** "Available / Busy" badge for a technician. */
export function AvailabilityBadge({ isAvailable, size }: { isAvailable: boolean; size?: "sm" | "md" }) {
  const meta = AVAILABILITY_META[isAvailable ? "available" : "busy"];
  return <DotBadge {...meta} size={size} pulse={isAvailable} />;
}
