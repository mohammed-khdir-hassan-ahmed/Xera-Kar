"use client";

import { CheckCircle2, Loader2, MessageCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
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

/** One-time profile step after signing up with Clerk, with Meta WhatsApp OTP phone verification. */
export function OnboardingForm({ email, defaultName, defaultRole = "CUSTOMER", categories, next }: OnboardingFormProps) {
  const { state, onSubmit, pending, errors } = useFormAction(completeOnboardingAction, initialState);
  const [role, setRole] = useState<"CUSTOMER" | "TECHNICIAN">((state.values?.role as "TECHNICIAN") ?? defaultRole);
  const [city, setCity] = useState(state.values?.city ?? "");
  const [categorySlug, setCategorySlug] = useState(state.values?.categorySlug ?? "");

  // WhatsApp OTP state
  const [phone, setPhone] = useState(state.values?.phone ?? "");
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState("");
  const [phoneVerified, setPhoneVerified] = useState(false);
  const [otpSending, setOtpSending] = useState(false);
  const [otpVerifying, setOtpVerifying] = useState(false);

  const handlePhoneChange = (val: string) => {
    setPhone(val);
    if (phoneVerified) {
      setPhoneVerified(false);
      setOtpSent(false);
      setOtpCode("");
    }
  };

  const handleSendWhatsAppOtp = async () => {
    const cleaned = phone.replace(/\D/g, "");
    if (!/^07\d{9}$/.test(cleaned)) {
      toast.error("ژمارەی مۆبایل دەبێت 11 ژمارە بێت و بە 07 دەست پێبکات");
      return;
    }
    setOtpSending(true);
    try {
      const res = await fetch("/api/otp/whatsapp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: cleaned }),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; message?: string } | null;
      if (res.ok && data?.ok) {
        setOtpSent(true);
        toast.success(data.message ?? "کۆد نێردرا بۆ واتسئەپەکەت");
      } else {
        toast.error(data?.message ?? "نەتوانرا کۆد بنێردرێت");
      }
    } catch {
      toast.error("هەڵەی پەیوەندی ڕوویدا");
    } finally {
      setOtpSending(false);
    }
  };

  const handleVerifyWhatsAppOtp = async () => {
    const code = otpCode.replace(/\D/g, "");
    if (code.length !== 6) {
      toast.error("تکایە کۆدە 6 ژمارەییەکە بە تەواوی بنووسە");
      return;
    }
    setOtpVerifying(true);
    try {
      const res = await fetch("/api/otp/whatsapp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: phone.replace(/\D/g, ""), code }),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; message?: string } | null;
      if (res.ok && data?.ok) {
        setPhoneVerified(true);
        setOtpSent(false);
        toast.success(data.message ?? "ژمارە مۆبایل پشتڕاست کرایەوە");
      } else {
        toast.error(data?.message ?? "کۆدەکە هەڵەیە");
      }
    } catch {
      toast.error("هەڵەی پەیوەندی ڕوویدا");
    } finally {
      setOtpVerifying(false);
    }
  };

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
          <AuthInput
            {...fieldA11y("fullName", errors.fullName)}
            autoComplete="name"
            placeholder="بۆ نموونە: ئاراس محەمەد"
            defaultValue={state.values?.fullName ?? defaultName}
          />
        </AuthField>

        <AuthField id="phone" label="ژمارەی مۆبایل (واتسئەپ)" error={errors.phone} showLabel>
          <div className="flex gap-2">
            <AuthInput
              {...fieldA11y("phone", errors.phone)}
              ltr
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              placeholder="07XX XXX XXXX"
              value={phone}
              onChange={(e) => handlePhoneChange(e.target.value)}
            />
            {phoneVerified ? (
              <span className="inline-flex h-12 shrink-0 items-center gap-1.5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 text-xs font-bold text-emerald-700">
                <CheckCircle2 className="size-4" />
                پشتڕاستکرا
              </span>
            ) : (
              <Button
                type="button"
                variant="outline"
                disabled={otpSending}
                onClick={handleSendWhatsAppOtp}
                className="h-12 shrink-0 rounded-2xl border-emerald-500/40 bg-emerald-500/8 px-3.5 text-xs font-bold text-emerald-700 hover:bg-emerald-500/15"
              >
                {otpSending ? <Loader2 className="size-4 animate-spin" /> : <MessageCircle className="size-4" />}
                {otpSent ? "دووبارە ناردن" : "کۆدی واتسئەپ"}
              </Button>
            )}
          </div>

          {otpSent && !phoneVerified && (
            <div className="mt-2 flex items-center gap-2 rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-2.5">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                dir="ltr"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="123456"
                className="h-10 min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-center font-mono text-base font-bold tracking-[0.35em] text-navy outline-none focus:border-brand"
              />
              <Button
                type="button"
                size="sm"
                disabled={otpVerifying || otpCode.length !== 6}
                onClick={handleVerifyWhatsAppOtp}
                className="h-10 shrink-0 rounded-xl px-4 text-xs font-bold"
              >
                {otpVerifying && <Loader2 className="size-3.5 animate-spin" />}
                پشتڕاستکردنەوە
              </Button>
            </div>
          )}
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
