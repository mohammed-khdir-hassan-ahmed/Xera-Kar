"use client";

import { Loader2, MapPinned, Phone, Star, X } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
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
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { RequestProgress } from "@/components/dashboard/request-progress";
import { StatusBadge } from "@/components/shared/status-badge";
import { UserAvatar } from "@/components/shared/user-avatar";
import { useBookingStatus } from "@/hooks/use-booking-status";
import { createReviewAction } from "@/lib/actions/bookings";
import { CUSTOMER_TRANSITIONS } from "@/lib/constants";
import type { BookingView } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Cancel, track (progress + technician contact) and review actions for the customer. */
export function CustomerRequestActions({ booking }: { booking: BookingView }) {
  const { pending, change } = useBookingStatus(booking.id);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const canCancel = CUSTOMER_TRANSITIONS[booking.status]?.includes("CANCELLED");
  const canReview = booking.status === "COMPLETED" && !booking.review && booking.technician;

  return (
    <>
      {canCancel && (
        <Button
          variant="ghost"
          size="lg"
          disabled={pending}
          onClick={() => setConfirmCancel(true)}
          className="text-rose-700 hover:bg-rose-50 hover:text-rose-800"
        >
          <X />
          هەڵوەشاندنەوە
        </Button>
      )}

      {canReview && <ReviewDialog booking={booking} />}

      <Dialog>
        <DialogTrigger asChild>
          <Button variant="navy" size="lg">
            <MapPinned />
            بەدواداچوون
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-foreground">
              بەدواداچوونی داواکاری
              <span dir="ltr" className="font-mono text-sm text-muted-foreground tabular-nums">
                #{booking.bookingCode}
              </span>
            </DialogTitle>
            <DialogDescription className="flex items-center gap-2">
              {booking.service.titleKu}
              <StatusBadge status={booking.status} />
            </DialogDescription>
          </DialogHeader>

          <RequestProgress status={booking.status} />

          {booking.technician && (
            <>
              <Separator />
              <div className="flex items-center gap-3">
                <UserAvatar name={booking.technician.fullName} src={booking.technician.avatarUrl} />
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground">تەکنیکاری دیاریکراو</p>
                  <p className="font-bold text-foreground">{booking.technician.fullName}</p>
                </div>
                {booking.status !== "PENDING" && (
                  <Button asChild variant="outline" size="lg">
                    <a href={`tel:${booking.technician.phone}`}>
                      <Phone />
                      پەیوەندی
                    </a>
                  </Button>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={confirmCancel} onOpenChange={setConfirmCancel}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>هەڵوەشاندنەوەی داواکاری؟</DialogTitle>
            <DialogDescription>
              داواکاری <span dir="ltr" className="font-mono">#{booking.bookingCode}</span> هەڵدەوەشێتەوە
              {booking.technician ? " و تەکنیکارەکە ئاگادار دەکرێتەوە" : ""}.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <DialogClose asChild>
              <Button variant="outline">نەخێر</Button>
            </DialogClose>
            <Button
              variant="destructive"
              disabled={pending}
              onClick={async () => {
                if (await change("CANCELLED")) setConfirmCancel(false);
              }}
            >
              {pending && <Loader2 className="animate-spin" />}
              بەڵێ، هەڵیوەشێنەوە
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function ReviewDialog({ booking }: { booking: BookingView }) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [pending, startTransition] = useTransition();
  const labels = ["", "خراپ", "ناوەند", "باش", "زۆر باش", "نایاب"];

  const submit = () =>
    startTransition(async () => {
      const result = await createReviewAction({ bookingId: booking.id, rating, comment: comment || undefined });
      if (result.ok) {
        toast.success(result.message);
        setOpen(false);
      } else {
        toast.error(result.message);
      }
    });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="lg">
          <Star className="fill-current" />
          هەڵسەنگاندن
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader className="items-center text-center sm:text-center">
          <DialogTitle>کارەکەی {booking.technician?.fullName} چۆن بوو؟</DialogTitle>
          <DialogDescription>هەڵسەنگاندنەکەت یارمەتیی کڕیارانی تر دەدات.</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col items-center gap-2" onMouseLeave={() => setHover(0)}>
          <div className="flex flex-row-reverse gap-1" role="radiogroup" aria-label="هەڵسەنگاندن">
            {[5, 4, 3, 2, 1].map((value) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={rating === value}
                aria-label={`${value} ئەستێرە`}
                onMouseEnter={() => setHover(value)}
                onClick={() => setRating(value)}
                className="rounded-md p-1 transition-transform hover:scale-110 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <Star
                  className={cn(
                    "size-9 transition-colors",
                    value <= (hover || rating) ? "fill-amber-400 text-amber-400" : "fill-muted text-muted",
                  )}
                />
              </button>
            ))}
          </div>
          <span className="h-5 text-sm font-semibold text-brand dark:text-[#7da0ff]">{labels[hover || rating]}</span>
        </div>

        <div className="grid gap-2">
          <Label htmlFor={`comment-${booking.id}`}>کۆمێنت (ئارەزوومەندانە)</Label>
          <Textarea
            id={`comment-${booking.id}`}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={500}
            placeholder="ئەزموونەکەت بنووسە..."
          />
        </div>

        <DialogFooter>
          <Button size="lg" className="w-full" disabled={pending || rating === 0} onClick={submit}>
            {pending && <Loader2 className="animate-spin" />}
            ناردنی هەڵسەنگاندن
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
