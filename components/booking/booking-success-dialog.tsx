"use client";

import Link from "next/link";
import { CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface BookingSuccessDialogProps {
  open: boolean;
  requestCode?: string;
  onOpenChange: (open: boolean) => void;
}

export function BookingSuccessDialog({ open, requestCode, onOpenChange }: BookingSuccessDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="items-center text-center sm:text-center">
          <span className="grid size-16 place-items-center rounded-full bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/50">
            <CircleCheck className="size-9" />
          </span>
          <DialogTitle className="mt-3 text-xl text-navy">داواکارییەکەت نێردرا!</DialogTitle>
          <DialogDescription className="text-base">
            تەکنیکارە نزیکەکان ئاگادار کرانەوە. کاتێک یەکێکیان قبوڵی کرد، ئاگادارت دەکەینەوە.
          </DialogDescription>
        </DialogHeader>

        {requestCode && (
          <div className="rounded-xl bg-muted/70 p-4 text-center">
            <p className="text-xs text-muted-foreground">ژمارەی داواکاری</p>
            <p dir="ltr" className="mt-1 font-mono text-2xl font-bold text-navy">
              {requestCode}
            </p>
          </div>
        )}

        <DialogFooter className="gap-2 sm:justify-center">
          <Button asChild size="lg" className="flex-1">
            <Link href="/dashboard/customer">بەدواداچوونی داواکاری</Link>
          </Button>
          <Button variant="outline" size="lg" className="flex-1" onClick={() => onOpenChange(false)}>
            داواکارییەکی تر
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
