"use client";

import { Loader2 } from "lucide-react";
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

/** One-time profile step after signing up with Clerk. */
export function OnboardingForm({ email, defaultName, defaultRole = "CUSTOMER", categories, next }: OnboardingFormProps) {
  const { state, onSubmit, pending, errors } = useFormAction(completeOnboardingAction, initialState);
  const [role, setRole] = useState<"CUSTOMER" | "TECHNICIAN">((state.values?.role as "TECHNICIAN") ?? defaultRole);
  const [city, setCity] = useState(state.values?.city ?? "");
  const [categorySlug, setCategorySlug] = useState(state.values?.categorySlug ?? "");

  return (
    <div className="w-full">
      <h1 className="text-[1.7rem] leading-tight font-bold tracking-tight text-navy sm:text-3xl">تەنها یەک هەنگاوی ماوە</h1>
      <p className="mt-2 text-[15px] text-slate-500">
        هەژمارەکەت بە{" "}
        <span dir="ltr" className="font-semibold text-navy">
          {email}
        </span>{" "}
        دروست کرا. ئەم زانیاریانە پڕبکەرەوە تا دەست پێبکەیت.
      </p>

      <form onSubmit={onSubmit} noValidate className="mt-7 grid gap-4">
        <AuthAlert message={state.message} ok={state.ok} />
        {next && <input type="hidden" name="next" value={next} />}

        <RoleSelector value={role} onValueChange={setRole} />

        <AuthField id="fullName" label="ناوی تەواو" error={errors.fullName} showLabel>
          <AuthInput {...fieldA11y("fullName", errors.fullName)} autoComplete="name" placeholder="بۆ نموونە: ئاراس محەمەد" defaultValue={state.values?.fullName ?? defaultName} />
        </AuthField>
        <AuthField id="phone" label="ژمارەی مۆبایل" error={errors.phone} showLabel>
          <AuthInput {...fieldA11y("phone", errors.phone)} ltr type="tel" inputMode="numeric" autoComplete="tel" placeholder="07XX XXX XXXX" defaultValue={state.values?.phone} />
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
                <SelectTrigger id="categorySlug" aria-invalid={errors.categorySlug ? true : undefined} className={selectClass}>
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
          <p className="rounded-xl bg-brand-50 px-3.5 py-2.5 text-xs leading-relaxed text-brand-700 ring-1 ring-brand-100">
            دوای تۆماربوون، بەڕێوەبەر هەژمارەکەت پشتڕاست دەکاتەوە و پاشان لە لیستی تەکنیکارەکاندا دەردەکەویت.
          </p>
        )}

        <Button type="submit" disabled={pending} className={cn(authPrimaryButtonClass, "mt-1")}>
          {pending && <Loader2 className="animate-spin" />}
          تەواوکردن
        </Button>
      </form>
    </div>
  );
}
