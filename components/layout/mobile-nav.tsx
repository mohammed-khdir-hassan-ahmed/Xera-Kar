"use client";

import Link from "next/link";
import { Menu } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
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
          className="size-10 rounded-full border-border/80 bg-card/85 shadow-xs backdrop-blur-md md:hidden dark:border-white/10 dark:bg-navy-800/85"
          aria-label="کردنەوەی مێنیو"
        >
          <Menu className="size-5" />
        </Button>
      </SheetTrigger>
      {/* In RTL the menu slides in from the right (start) edge */}
      <SheetContent side="right" className="w-80 gap-0">
        <SheetHeader className="border-b">
          <SheetTitle asChild>
            <div>
              <Logo />
            </div>
          </SheetTitle>
        </SheetHeader>
        <NavLinks
          items={MAIN_NAV}
          onNavigate={() => setOpen(false)}
          className="grid gap-1 p-4"
          linkClassName="rounded-xl px-3.5 py-2.5 text-base font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          activeClassName="bg-brand text-white hover:bg-brand hover:text-white"
        />
        <div className="mt-auto grid gap-2 border-t p-4">
          <Button asChild variant="outline" size="xl" onClick={() => setOpen(false)}>
            <Link href="/login">چوونەژوورەوە</Link>
          </Button>
          <Button asChild size="xl" onClick={() => setOpen(false)}>
            <Link href="/register">تۆماربوون</Link>
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
