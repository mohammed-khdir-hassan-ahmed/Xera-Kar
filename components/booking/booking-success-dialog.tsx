"use client";

import Link from "next/link";
import { Check, CircleCheck, Copy } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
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
  const [copied, setCopied] = useState(false);

  const copyCode = async () => {
    if (!requestCode) return;
    try {
      await navigator.clipboard.writeText(requestCode);
      setCopied(true);
      toast.success("کۆدی داواکاری کۆپی کرا");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl sm:max-w-md dark:border-white/12 dark:bg-zinc-950">
        <DialogHeader className="items-center text-center sm:text-center">
          <span className="grid size-16 place-items-center rounded-full bg-emerald-500/15 text-emerald-600 ring-8 ring-emerald-500/10 dark:text-emerald-400">
            <CircleCheck className="size-9" />
          </span>
          <DialogTitle className="mt-3 text-xl font-bold text-foreground">داواکارییەکەت بە سەرکەوتوویی نێردرا!</DialogTitle>
          <DialogDescription className="text-sm leading-relaxed">
            تەکنیکارە نزیکەکان ئاگادار کرانەوە. هەر کاتێک یەکێکیان قبوڵی کرد، ڕاستەوخۆ لە داشبۆرد ئاگادارت دەکەینەوە.
          </DialogDescription>
        </DialogHeader>

        {requestCode && (
          <div className="flex items-center justify-between rounded-2xl border border-border/80 bg-muted/50 px-4 py-3.5 dark:border-white/10 dark:bg-zinc-900">
            <div>
              <p className="text-xs text-muted-foreground">ژمارەی داواکاری</p>
              <p dir="ltr" className="mt-0.5 font-mono text-xl font-bold text-foreground tabular-nums">
                #{requestCode}
              </p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={copyCode} className="rounded-xl">
              {copied ? <Check className="size-4 text-emerald-500" /> : <Copy className="size-4" />}
              {copied ? "کۆپی کرا" : "کۆپیکردن"}
            </Button>
          </div>
        )}

        <DialogFooter className="gap-2 sm:justify-center">
          <Button asChild size="lg" className="flex-1 rounded-xl">
            <Link href="/dashboard/customer">بەدواداچوونی داواکاری</Link>
          </Button>
          <Button variant="outline" size="lg" className="flex-1 rounded-xl" onClick={() => onOpenChange(false)}>
            داواکارییەکی تر
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
