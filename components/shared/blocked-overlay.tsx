"use client";

import { useClerk } from "@clerk/nextjs";
import { Loader2, LogOut, ShieldBan } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

/**
 * Full-screen frozen overlay shown over the website when the signed-in user is blocked (`isActive = false`).
 * Prevents scrolling and all interactions with the underlying page.
 */
export function BlockedOverlay() {
  const clerk = useClerk();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
      await clerk.signOut().catch(() => null);
      router.replace("/");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="blocked-title"
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 p-4 backdrop-blur-md"
    >
      <div className="w-full max-w-md rounded-3xl border border-rose-500/30 bg-white p-7 text-center shadow-2xl dark:border-rose-500/25 dark:bg-zinc-950">
        <div className="mx-auto mb-5 grid size-16 place-items-center rounded-2xl bg-rose-500/12 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400">
          <ShieldBan className="size-8" />
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/12 px-3 py-1 text-xs font-bold text-rose-600 dark:text-rose-400">
          هەژمار ڕاگیراوە
        </span>

        <h2 id="blocked-title" className="mt-3.5 text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
          تۆ ناتوانیت بەکاری بهێنیت و ئەکسێست نییە
        </h2>

        <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
          هەژمارەکەت لەلایەن بەڕێوەبەرایەتیی خێراکارەوە بلۆک کراوە و ناتوانیت دەستت بە هیچ بەشێکی وێبسایتەکە بگات. بۆ
          لابردنی بلۆک پەیوەندی بە پشتگیرییەوە بکە.
        </p>

        <div className="mt-6">
          <Button
            type="button"
            variant="destructive"
            disabled={signingOut}
            onClick={handleSignOut}
            className="h-11 w-full rounded-full text-sm font-bold"
          >
            {signingOut ? <Loader2 className="size-4 animate-spin" /> : <LogOut className="size-4" />}
            {signingOut ? "چوونەدەرەوە..." : "چوونەدەرەوە لە هەژمار"}
          </Button>
        </div>
      </div>
    </div>
  );
}
