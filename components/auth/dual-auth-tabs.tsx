"use client";

import { SignIn, SignUp } from "@clerk/nextjs";
import { Mail, MessageCircle } from "lucide-react";
import { useState } from "react";
import { authAppearance } from "@/components/auth/clerk-appearance";
import { WhatsAppAuthFlow } from "@/components/auth/whatsapp-auth-flow";
import type { CategoryRef } from "@/lib/types";
import { cn } from "@/lib/utils";

interface DualAuthTabsProps {
  mode: "sign-in" | "sign-up";
  categories: CategoryRef[];
  defaultRole?: "CUSTOMER" | "TECHNICIAN";
  redirectUrl?: string;
  forceRedirectUrl?: string;
}

export function DualAuthTabs({ mode, categories, defaultRole = "CUSTOMER", redirectUrl, forceRedirectUrl }: DualAuthTabsProps) {
  const [method, setMethod] = useState<"clerk" | "whatsapp">("clerk");

  return (
    <div className="grid w-full gap-6">
      {/* Minimalist segmented control */}
      <div className="mx-auto grid w-full max-w-[320px] grid-cols-2 gap-1 rounded-full border border-slate-200/80 bg-slate-100/70 p-1">
        <button
          type="button"
          onClick={() => setMethod("clerk")}
          className={cn(
            "flex h-9 items-center justify-center gap-1.5 rounded-full text-xs font-bold transition-all duration-200",
            method === "clerk"
              ? "bg-white text-navy shadow-sm ring-1 ring-slate-200/60"
              : "text-slate-500 hover:text-navy",
          )}
        >
          <Mail className={cn("size-3.5", method === "clerk" ? "text-brand" : "text-slate-400")} />
          ئیمەیڵ و Google
        </button>

        <button
          type="button"
          onClick={() => setMethod("whatsapp")}
          className={cn(
            "flex h-9 items-center justify-center gap-1.5 rounded-full text-xs font-bold transition-all duration-200",
            method === "whatsapp"
              ? "bg-white text-navy shadow-sm ring-1 ring-slate-200/60"
              : "text-slate-500 hover:text-navy",
          )}
        >
          <MessageCircle className={cn("size-3.5", method === "whatsapp" ? "text-emerald-600" : "text-slate-400")} />
          واتسئەپ
        </button>
      </div>

      {method === "clerk" ? (
        mode === "sign-in" ? (
          <SignIn
            appearance={authAppearance}
            routing="path"
            path="/login"
            signUpUrl="/register"
            fallbackRedirectUrl={redirectUrl ?? "/dashboard"}
          />
        ) : (
          <SignUp
            appearance={authAppearance}
            routing="path"
            path="/register"
            signInUrl="/login"
            forceRedirectUrl={forceRedirectUrl ?? "/onboarding"}
          />
        )
      ) : (
        <WhatsAppAuthFlow
          categories={categories}
          defaultRole={defaultRole}
          redirectUrl={redirectUrl}
          initialMode={mode === "sign-up" ? "register" : "login"}
        />
      )}
    </div>
  );
}
