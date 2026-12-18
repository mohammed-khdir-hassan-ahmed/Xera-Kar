"use client";

import { Check, Share2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function ShareProfileButton({ name }: { name: string }) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: `${name} — خێراکار`, url });
        return;
      } catch {
        // User cancelled or share unavailable — fall through to copy
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("لینکی پڕۆفایلەکە کۆپی کرا");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("نەتوانرا لینکەکە کۆپی بکرێت");
    }
  };

  return (
    <Button type="button" variant="outline" size="sm" onClick={handleShare} className="h-9 w-full rounded-full text-xs font-semibold">
      {copied ? <Check className="size-3.5 text-emerald-600" /> : <Share2 className="size-3.5" />}
      {copied ? "کۆپی کرا" : "هاوبەشکردن"}
    </Button>
  );
}
