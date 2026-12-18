"use client";

import { useClerk } from "@clerk/nextjs";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Loader2, LogOut } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AuthAlert, AuthField, authPrimaryButtonClass } from "@/components/auth/auth-field";
import { AuthInput, authInputClass } from "@/components/auth/icon-input";
import { RoleSelector } from "@/components/auth/role-selector";
import { CategoryIcon } from "@/components/shared/category-icon";
import { fieldA11y } from "@/components/shared/form-field";
import { useFormAction } from "@/hooks/use-form-action";
import { completeOnboardingAction } from "@/lib/actions/onboarding";
import { CITIES } from "@/lib/constants";
import type { ActionState, CategoryRef } from "@/lib/types";
import { cn } from "@/lib/utils";

const initialState: ActionState = { ok: false, message: "" };
const selectClass = cn(authInputClass, "h-12! w-full data-placeholder:text-slate-400");

interface OnboardingFormProps {
  email: string;
  defaultName?: string;
  defaultRole?: "CUSTOMER" | "TECHNICIAN";
  categories: CategoryRef[];
  next?: string;
}

/**
 * 2-step onboarding after first-time Google / Facebook / Apple / Email sign-up:
 * Step 1: Choose role (Customer vs Technician)
 * Step 2: Fill profile details (with a Back button to Step 1)
 */
export function OnboardingForm({ email, defaultName, defaultRole = "CUSTOMER", categories, next }: OnboardingFormProps) {
  const clerk = useClerk();
  const { state, onSubmit, pending, errors } = useFormAction(completeOnboardingAction, initialState);
  const [step, setStep] = useState<1 | 2>(1);
  const [signingOut, setSigningOut] = useState(false);
  const [role, setRole] = useState<"CUSTOMER" | "TECHNICIAN">((state.values?.role as "TECHNICIAN") ?? defaultRole);
  const [city, setCity] = useState(state.values?.city ?? "");
  const [categorySlug, setCategorySlug] = useState(state.values?.categorySlug ?? "");

  return (
    <div className="w-full">
      {/* Step indicator */}
      <div className="mb-5 flex items-center justify-center gap-2">
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition-colors",
            step === 1 ? "bg-brand text-white" : "bg-brand/10 text-brand",
          )}
        >
          {step > 1 ? <CheckCircle2 className="size-3.5" /> : "1"}
          جۆری هەژمار
        </span>
        <span className="h-0.5 w-6 rounded-full bg-slate-200" />
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition-colors",
            step === 2 ? "bg-brand text-white" : "bg-slate-100 text-slate-400",
          )}
        >
          2
          زانیارییەکان
        </span>
      </div>

      {/* ==================== STEP 1: Choose Role ==================== */}
      {step === 1 && (
        <div className="grid gap-5">
          <div className="space-y-1.5 text-center">
            <h1 className="text-[1.6rem] leading-tight font-bold tracking-tight text-navy sm:text-2xl">
              وەک کێ دەتەوێت داخڵ بیت؟
            </h1>
            <p className="text-xs leading-relaxed text-slate-500">
              هەژمارەکەت بە{" "}
              <span dir="ltr" className="font-semibold text-navy">
                {email}
              </span>{" "}
              دروست کرا. ڕۆڵەکەت هەڵبژێرە بۆ بەردەوامبوون.
            </p>
          </div>

          <RoleSelector value={role} onValueChange={setRole} />

          {role === "TECHNICIAN" && (
            <div className="flex items-start gap-2.5 rounded-2xl border border-amber-500/25 bg-amber-50/80 p-3.5 text-xs leading-relaxed text-amber-800">
              <Clock className="mt-0.5 size-4 shrink-0 text-amber-600" />
              <p>
                دوای تەواوکردنی زانیارییەکان، هەژماری تەکنیکارەکەت لە دۆخی <b>چاوەڕوانیدا (Pending)</b> دەبێت تا بەڕێوەبەر قبوڵی دەکات.
              </p>
            </div>
          )}

          <Button
            type="button"
            onClick={() => setStep(2)}
            className={cn(authPrimaryButtonClass, "mt-1 rounded-full")}
          >
            بەردەوامبوون
            <ArrowLeft className="size-4" />
          </Button>

          <button
            type="button"
            disabled={signingOut}
            onClick={async () => {
              setSigningOut(true);
              await clerk.signOut({ redirectUrl: "/register" });
            }}
            className="mx-auto inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition-colors hover:text-navy disabled:opacity-50"
          >
            {signingOut ? <Loader2 className="size-3.5 animate-spin" /> : <LogOut className="size-3.5" />}
            گەڕانەوە بۆ پەڕەی تۆماربوون (هەژمارێکی تر)
          </button>
        </div>
      )}

      {/* ==================== STEP 2: Profile Details ==================== */}
      {step === 2 && (
        <div>
          <div className="space-y-1 text-center">
            <h1 className="text-[1.6rem] leading-tight font-bold tracking-tight text-navy sm:text-2xl">
              {role === "TECHNICIAN" ? "زانیارییەکانی تەکنیکار" : "زانیارییەکانی کڕیار"}
            </h1>
            <p className="text-xs text-slate-500">ئەم زانیاریانە پڕبکەرەوە تا هەژمارەکەت تەواو ببێت.</p>
          </div>

          <form onSubmit={onSubmit} noValidate className="mt-6 grid gap-4">
            <AuthAlert message={state.message} ok={state.ok} />
            <input type="hidden" name="role" value={role} />
            {next && <input type="hidden" name="next" value={next} />}

            <AuthField id="fullName" label="ناوی تەواو" error={errors.fullName} showLabel>
              <AuthInput
                {...fieldA11y("fullName", errors.fullName)}
                autoComplete="name"
                placeholder="بۆ نموونە: ئاراس محەمەد"
                defaultValue={state.values?.fullName ?? defaultName}
              />
            </AuthField>

            <AuthField id="phone" label="ژمارەی مۆبایل" error={errors.phone} showLabel>
              <AuthInput
                {...fieldA11y("phone", errors.phone)}
                ltr
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                placeholder="07XX XXX XXXX"
                defaultValue={state.values?.phone}
              />
            </AuthField>

            <div className={cn("grid gap-4", role === "TECHNICIAN" && "@sm:grid-cols-2")}>
              <AuthField id="city" label="شار" error={errors.city} showLabel>
                <Select name="city" value={city} onValueChange={setCity}>
                  <SelectTrigger id="city" aria-invalid={errors.city ? true : undefined} className={selectClass}>
                    <SelectValue placeholder="شارەکەت هەڵبژێرە" />
                  </SelectTrigger>
                  <SelectContent position="popper">
                    {CITIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </AuthField>
              {role === "TECHNICIAN" && (
                <AuthField id="categorySlug" label="پسپۆڕی" error={errors.categorySlug} showLabel>
                  <Select name="categorySlug" value={categorySlug} onValueChange={setCategorySlug}>
                    <SelectTrigger
                      id="categorySlug"
                      aria-invalid={errors.categorySlug ? true : undefined}
                      className={selectClass}
                    >
                      <SelectValue placeholder="پسپۆڕییەکەت هەڵبژێرە" />
                    </SelectTrigger>
                    <SelectContent position="popper">
                      {categories.map((c) => (
                        <SelectItem key={c.slug} value={c.slug}>
                          <CategoryIcon name={c.iconName} className="text-brand" />
                          {c.nameKu}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </AuthField>
              )}
            </div>

            {role === "TECHNICIAN" && (
              <p className="rounded-xl bg-amber-50/90 px-3.5 py-2.5 text-xs leading-relaxed text-amber-800 ring-1 ring-amber-500/20">
                دوای ناردن، داواکارییەکەت دەچێتە دۆخی چاوەڕوانی (Pending) تا ئەدمین پەسەندی دەکات.
              </p>
            )}

            <div className="mt-1 flex items-center gap-2.5">
              <Button
                type="button"
                variant="outline"
                disabled={pending}
                onClick={() => setStep(1)}
                className="h-12 shrink-0 rounded-full border-slate-200 px-5 text-sm font-bold text-slate-600 hover:bg-slate-50 hover:text-navy"
              >
                <ArrowRight className="size-4" />
                گەڕانەوە
              </Button>
              <Button type="submit" disabled={pending} className={cn(authPrimaryButtonClass, "flex-1 rounded-full")}>
                {pending && <Loader2 className="animate-spin" />}
                {role === "TECHNICIAN" ? "ناردنی داواکاری" : "تەواوکردن"}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
