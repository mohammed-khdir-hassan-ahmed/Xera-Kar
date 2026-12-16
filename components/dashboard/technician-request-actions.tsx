"use client";

import { Car, Check, CircleCheckBig, Hand, Loader2, Play, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useBookingStatus } from "@/hooks/use-booking-status";
import { CURRENCY_LABELS } from "@/lib/constants";
import type { BookingView } from "@/lib/types";

interface TechnicianRequestActionsProps {
  booking: BookingView;
  /** "open" = unassigned request in the technician's area that they can claim. */
  mode: "assigned" | "open";
}

/** Accept / reject / on-the-way / start / complete buttons shown to the technician. */
export function TechnicianRequestActions({ booking, mode }: TechnicianRequestActionsProps) {
  const { pending, change } = useBookingStatus(booking.id);
  const [dialog, setDialog] = useState<"reject" | "complete" | null>(null);
  const [reason, setReason] = useState("");
  const [finalPrice, setFinalPrice] = useState(booking.quotedPrice?.toString() ?? "");
  const spinner = pending ? <Loader2 className="animate-spin" /> : null;

  if (mode === "open") {
    return (
      <Button size="lg" disabled={pending} onClick={() => change("ACCEPTED")}>
        {spinner ?? <Hand />}
        وەرگرتنی ئەم کارە
      </Button>
    );
  }

  return (
    <>
      {booking.status === "PENDING" && (
        <>
          <Button
            variant="outline"
            size="lg"
            disabled={pending}
            onClick={() => setDialog("reject")}
            className="text-rose-700 hover:bg-rose-50 hover:text-rose-800"
          >
            <X />
            ڕەتکردنەوە
          </Button>
          <Button size="lg" disabled={pending} onClick={() => change("ACCEPTED")}>
            {spinner ?? <Check />}
            قبوڵکردن
          </Button>
        </>
      )}
      {booking.status === "ACCEPTED" && (
        <Button variant="navy" size="lg" disabled={pending} onClick={() => change("ON_THE_WAY")}>
          {spinner ?? <Car className="rtl:-scale-x-100" />}
          بەڕێوەم
        </Button>
      )}
      {booking.status === "ON_THE_WAY" && (
        <Button variant="navy" size="lg" disabled={pending} onClick={() => change("IN_PROGRESS")}>
          {spinner ?? <Play className="rtl:-scale-x-100" />}
          گەیشتم، دەستپێکردنی کار
        </Button>
      )}
      {booking.status === "IN_PROGRESS" && (
        <Button size="lg" disabled={pending} onClick={() => setDialog("complete")} className="bg-emerald-600 hover:bg-emerald-700">
          <CircleCheckBig />
          تەواوکردنی کار
        </Button>
      )}

      <Dialog open={dialog === "reject"} onOpenChange={(open) => !open && setDialog(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>ڕەتکردنەوەی داواکاری؟</DialogTitle>
            <DialogDescription>
              داواکاری <span dir="ltr" className="font-mono">#{booking.bookingCode}</span> ڕەت دەکرێتەوە و کڕیار ئاگادار دەکرێتەوە.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-2">
            <Label htmlFor={`reason-${booking.id}`}>هۆکار (ئارەزوومەندانە)</Label>
            <Textarea
              id={`reason-${booking.id}`}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              maxLength={500}
              placeholder="بۆ نموونە: لەو کاتەدا سەرقاڵم"
            />
          </div>
          <DialogFooter className="gap-2">
            <DialogClose asChild>
              <Button variant="outline">پاشگەزبوونەوە</Button>
            </DialogClose>
            <Button
              variant="destructive"
              disabled={pending}
              onClick={async () => {
                if (await change("REJECTED", { reason: reason || undefined })) setDialog(null);
              }}
            >
              {spinner}
              بەڵێ، ڕەتی بکەرەوە
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={dialog === "complete"} onOpenChange={(open) => !open && setDialog(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>تەواوکردنی کار</DialogTitle>
            <DialogDescription>نرخی کۆتایی کارەکە بنووسە. کڕیار ئاگادار دەکرێتەوە و دەتوانێت هەڵسەنگاندن بکات.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-2">
            <Label htmlFor={`price-${booking.id}`}>نرخی کۆتایی ({CURRENCY_LABELS[booking.currency]})</Label>
            <Input
              id={`price-${booking.id}`}
              type="number"
              inputMode="numeric"
              min={0}
              step={250}
              dir="ltr"
              value={finalPrice}
              onChange={(e) => setFinalPrice(e.target.value)}
              placeholder="25000"
              className="h-11 text-start"
            />
          </div>
          <DialogFooter className="gap-2">
            <DialogClose asChild>
              <Button variant="outline">پاشگەزبوونەوە</Button>
            </DialogClose>
            <Button
              disabled={pending}
              className="bg-emerald-600 hover:bg-emerald-700"
              onClick={async () => {
                const price = finalPrice.trim() === "" ? undefined : Number(finalPrice);
                if (price !== undefined && (!Number.isFinite(price) || price < 0)) return;
                if (await change("COMPLETED", { finalPrice: price })) setDialog(null);
              }}
            >
              {spinner ?? <CircleCheckBig />}
              تەواوکردن
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
