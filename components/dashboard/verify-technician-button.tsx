"use client";

import { BadgeCheck, Loader2, ShieldOff } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { setTechnicianVerifiedAction } from "@/lib/actions/technician";

export function VerifyTechnicianButton({ technicianId, isVerified }: { technicianId: string; isVerified: boolean }) {
  const [pending, startTransition] = useTransition();

  const toggle = () =>
    startTransition(async () => {
      const result = await setTechnicianVerifiedAction(technicianId, !isVerified);
      if (result.ok) toast.success(result.message);
      else toast.error(result.message);
    });

  return isVerified ? (
    <Button variant="ghost" size="sm" disabled={pending} onClick={toggle} className="text-rose-700 hover:bg-rose-50 hover:text-rose-800">
      {pending ? <Loader2 className="animate-spin" /> : <ShieldOff />}
      لابردنی پشتڕاستکردنەوە
    </Button>
  ) : (
    <Button size="sm" disabled={pending} onClick={toggle}>
      {pending ? <Loader2 className="animate-spin" /> : <BadgeCheck />}
      پشتڕاستکردنەوە
    </Button>
  );
}
