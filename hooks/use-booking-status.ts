"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { updateBookingStatusAction } from "@/lib/actions/bookings";
import type { BookingStatus } from "@/lib/types";

/**
 * Runs a booking status change on the server and shows a toast.
 * The server action calls `refresh()` / `updateTag()`, so the dashboard
 * re-renders with fresh data from the database — no local state to sync.
 */
export function useBookingStatus(bookingId: string) {
  const [pending, startTransition] = useTransition();

  const change = (nextStatus: BookingStatus, extra?: { finalPrice?: number; reason?: string }) =>
    new Promise<boolean>((resolve) => {
      startTransition(async () => {
        const result = await updateBookingStatusAction({ bookingId, nextStatus, ...extra });
        if (result.ok) toast.success(result.message);
        else toast.error(result.message);
        resolve(result.ok);
      });
    });

  return { pending, change };
}
