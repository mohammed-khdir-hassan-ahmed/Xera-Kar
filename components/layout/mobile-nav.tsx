"use client";

import Link from "next/link";
import { ArrowLeft, Menu } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { MAIN_NAV } from "@/components/layout/nav-config";
import { NavLinks } from "@/components/layout/nav-links";
import { Logo } from "@/components/shared/logo";

export function MobileNav() {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="size-10 rounded-full border-border/80 bg-white/90 shadow-xs backdrop-blur-md md:hidden dark:border-white/12 dark:bg-zinc-950/90"
          aria-label="کردنەوەی مێنیو"
        >
          <Menu className="size-5" />
        </Button>
      </SheetTrigger>
      {/* In RTL the menu slides in from the right (start) edge */}
      <SheetContent
        side="right"
        className="w-[min(84vw,320px)] gap-0 rounded-e-none border-s border-border/80 bg-white p-0 dark:border-white/12 dark:bg-zinc-950"
      >
        <SheetHeader className="border-b border-border/70 px-5 py-4 dark:border-white/10">
          <SheetTitle className="text-start">
            <Logo />
          </SheetTitle>
          <SheetDescription className="sr-only">مێنیوی گەڕان لە بەشەکانی خێراکار</SheetDescription>
        </SheetHeader>
        <NavLinks
          items={MAIN_NAV}
          onNavigate={() => setOpen(false)}
          className="grid gap-1.5 p-4"
          linkClassName="flex h-12 items-center rounded-2xl px-4 text-base font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          activeClassName="bg-brand text-white shadow-sm shadow-brand/25 hover:bg-brand hover:text-white"
        />
        <div className="mt-auto grid gap-2.5 border-t border-border/70 p-4 dark:border-white/10">
          <Button asChild size="xl" className="rounded-full" onClick={() => setOpen(false)}>
            <Link href="/book">
              داواکردنی دەستبەجێ
              <ArrowLeft className="size-4" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="rounded-full" onClick={() => setOpen(false)}>
            <Link href="/register?role=technician">ببە بە تەکنیکار</Link>
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
