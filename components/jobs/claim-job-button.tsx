"use client";

import { CheckCircle2, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { updateBookingStatusAction } from "@/lib/actions/bookings";

export function ClaimJobButton({ bookingId, className }: { bookingId: string; className?: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const handleClaim = () => {
    startTransition(async () => {
      const res = await updateBookingStatusAction({ bookingId, nextStatus: "ACCEPTED" });
      if (res.ok) {
        toast.success(res.message || "کارەکە بە سەرکەوتوویی وەرگیرا!");
        router.push("/dashboard/technician");
        router.refresh();
      } else {
        toast.error(res.message || "نەتوانرا کارەکە وەربگیرێت");
      }
    });
  };

  return (
    <Button
      type="button"
      disabled={pending}
      onClick={handleClaim}
      className={className ?? "h-11 rounded-full bg-brand px-6 text-sm font-bold text-white shadow-sm shadow-brand/25 hover:bg-brand-600"}
    >
      {pending ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />}
      {pending ? "وەرگرتن..." : "وەرگرتنی ئەم کارە"}
    </Button>
  );
}
