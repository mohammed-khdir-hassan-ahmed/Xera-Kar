"use client";

import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  HardHat,
  Loader2,
  Lock,
  MessageCircle,
  Phone,
  RefreshCw,
  Send,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CategoryIcon } from "@/components/shared/category-icon";
import { CITIES } from "@/lib/constants";
import type { CategoryRef } from "@/lib/types";
import { cn } from "@/lib/utils";

interface WhatsAppAuthFlowProps {
  categories: CategoryRef[];
  defaultRole?: "CUSTOMER" | "TECHNICIAN";
  redirectUrl?: string;
  initialMode?: "login" | "register";
}

function getPasswordStrength(pw: string): { score: number; label: string; color: string } {
  if (!pw) return { score: 0, label: "", color: "bg-slate-200" };
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Za-z\u0600-\u06FF]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9\u0600-\u06FF]/.test(pw) || pw.length >= 12) score++;
  if (score <= 1) return { score: 1, label: "لاواز", color: "bg-rose-500" };
  if (score === 2) return { score: 2, label: "مامناوەند", color: "bg-amber-500" };
  if (score === 3) return { score: 3, label: "بەهێز", color: "bg-emerald-500" };
  return { score: 4, label: "زۆر بەهێز", color: "bg-emerald-600" };
}

export function WhatsAppAuthFlow({
  categories,
  defaultRole = "CUSTOMER",
  redirectUrl,
  initialMode = "login",
}: WhatsAppAuthFlowProps) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register" | "forgot">(initialMode);
  const [step, setStep] = useState<1 | 2 | 3>(1);

  // Shared fields
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Register-only fields
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<"CUSTOMER" | "TECHNICIAN">(defaultRole);
  const [city, setCity] = useState<string>(CITIES[0]);
  const [categorySlug, setCategorySlug] = useState<string>(categories[0]?.slug ?? "");

  // OTP state
  const [channel, setChannel] = useState<"telegram" | "whatsapp">("telegram");
  const [telegramLinkUrl, setTelegramLinkUrl] = useState<string | null>(null);
  const [digits, setDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [countdown, setCountdown] = useState(0);
  const [busy, setBusy] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const strength = getPasswordStrength(password);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setInterval(() => setCountdown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(t);
  }, [countdown]);

  const switchMode = (nextMode: "login" | "register" | "forgot") => {
    setMode(nextMode);
    setStep(1);
    setDigits(["", "", "", "", "", ""]);
    setCountdown(0);
    setTelegramLinkUrl(null);
    if (nextMode === "forgot") {
      setPassword("");
    }
  };

  // FORGOT STEP 1: Send 1-min WhatsApp OTP for password reset
  const handleForgotSendOtp = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!phone.trim()) {
      toast.error("تکایە ژمارە مۆبایلەکەت بنووسە");
      return;
    }
    setBusy(true);
    setTelegramLinkUrl(null);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, channel }),
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
        needsTelegramStart?: boolean;
        telegramBotUrl?: string;
      } | null;
      if (!res.ok || !data?.ok) {
        if (data?.needsTelegramStart && data.telegramBotUrl) {
          setTelegramLinkUrl(data.telegramBotUrl);
        }
        toast.error(data?.message ?? "نەتوانرا کۆد بنێردرێت");
        return;
      }
      toast.success(data.message ?? "کۆد نێردرا");
      setDigits(["", "", "", "", "", ""]);
      setCountdown(60);
      setStep(2);
      setTimeout(() => inputRefs.current[0]?.focus(), 80);
    } catch {
      toast.error("هەڵەی پەیوەندی ڕوویدا");
    } finally {
      setBusy(false);
    }
  };

  // FORGOT STEP 2: Verify 6-digit OTP -> Move to Step 3 (New Password)
  const handleForgotVerifyOtp = async (overrideCode?: string) => {
    const code = (overrideCode ?? digits.join("")).replace(/\D/g, "");
    if (code.length !== 6) {
      toast.error("تکایە هەر 6 ژمارەکەی کۆدی واتسئەپ بنووسە");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, code, verifyOnly: true }),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; message?: string } | null;
      if (!res.ok || !data?.ok) {
        toast.error(data?.message ?? "کۆدەکە هەڵەیە");
        return;
      }
      toast.success(data.message ?? "کۆدەکە پشتڕاست کرایەوە");
      setPassword("");
      setStep(3);
    } catch {
      toast.error("هەڵەی پەیوەندی ڕوویدا");
    } finally {
      setBusy(false);
    }
  };

  // FORGOT STEP 3: Save new strong password & auto-login
  const handleResetPassword = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (password.length < 8 || !/[A-Za-z\u0600-\u06FF]/.test(password) || !/\d/.test(password)) {
      toast.error("وشەی نهێنیی نوێ دەبێت لانیکەم 8 پیت بێت و پیت و ژمارەی تێدابێت");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newPassword: password }),
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
        redirectTo?: string;
      } | null;
      if (!res.ok || !data?.ok) {
        toast.error(data?.message ?? "نەتوانرا وشەی نهێنی بگۆڕدرێت");
        return;
      }
      toast.success(data.message ?? "وشەی نهێنیت بە سەرکەوتوویی گۆڕدرا");
      router.push(redirectUrl || data.redirectTo || "/dashboard");
      router.refresh();
    } catch {
      toast.error("هەڵەی پەیوەندی ڕوویدا");
    } finally {
      setBusy(false);
    }
  };

  // LOGIN STEP 1: Verify Phone + Password -> Send 1-min WhatsApp OTP
  const handleLoginPassword = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!phone.trim() || !password) {
      toast.error("تکایە ژمارە مۆبایل و وشەی نهێنی بنووسە");
      return;
    }

    setBusy(true);
    setTelegramLinkUrl(null);
    try {
      const res = await fetch("/api/auth/login-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, password, channel }),
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
        needsTelegramStart?: boolean;
        telegramBotUrl?: string;
      } | null;
      if (!res.ok || !data?.ok) {
        if (data?.needsTelegramStart && data.telegramBotUrl) {
          setTelegramLinkUrl(data.telegramBotUrl);
        }
        toast.error(data?.message ?? "زانیارییەکان هەڵەن");
        return;
      }
      toast.success(data.message ?? "کۆد نێردرا");
      setDigits(["", "", "", "", "", ""]);
      setCountdown(60);
      setStep(2);
      setTimeout(() => inputRefs.current[0]?.focus(), 80);
    } catch {
      toast.error("هەڵەی پەیوەندی ڕوویدا");
    } finally {
      setBusy(false);
    }
  };

  // REGISTER STEP 1 -> STEP 2: Validate Name + Strong Password
  const handleRegisterStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 3) {
      toast.error("تکایە ناوی تەواوت بنووسە (لانیکەم 3 پیت)");
      return;
    }
    if (password.length < 8 || !/[A-Za-z\u0600-\u06FF]/.test(password) || !/\d/.test(password)) {
      toast.error("وشەی نهێنی دەبێت لانیکەم 8 پیت بێت و پیت و ژمارە لەخۆبگرێت");
      return;
    }
    setStep(2);
  };

  // REGISTER STEP 2 -> STEP 3: Send 1-min WhatsApp OTP to Phone
  const handleRegisterSendOtp = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!phone.trim()) {
      toast.error("تکایە ژمارە مۆبایلەکەت بنووسە");
      return;
    }

    setBusy(true);
    setTelegramLinkUrl(null);
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, channel }),
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
        needsTelegramStart?: boolean;
        telegramBotUrl?: string;
      } | null;
      if (!res.ok || !data?.ok) {
        if (data?.needsTelegramStart && data.telegramBotUrl) {
          setTelegramLinkUrl(data.telegramBotUrl);
        }
        toast.error(data?.message ?? "نەتوانرا کۆد بنێردرێت");
        return;
      }
      toast.success(data.message ?? "کۆد نێردرا بۆ واتسئەپەکەت");
      setDigits(["", "", "", "", "", ""]);
      setCountdown(60);
      setStep(3);
      setTimeout(() => inputRefs.current[0]?.focus(), 80);
    } catch {
      toast.error("هەڵەی پەیوەندی ڕوویدا");
    } finally {
      setBusy(false);
    }
  };

  // FINAL OTP VERIFICATION (works for both Login Step 2 and Register Step 3)
  const handleVerifyOtp = async (codeOverride?: string) => {
    const code = codeOverride ?? digits.join("");
    if (code.length !== 6) {
      toast.error("تکایە هەر 6 ژمارەکە بنووسە");
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, code }),
      });
      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        needsProfile?: boolean;
        redirectTo?: string;
        message?: string;
      } | null;

      if (!res.ok || !data?.ok) {
        toast.error(data?.message ?? "کۆدەکە هەڵەیە یان کاتەکەی بەسەرچووە");
        return;
      }

      if (data.needsProfile) {
        // Complete registration with the Name, Strong Password & Role collected in Step 1
        const compRes = await fetch("/api/auth/complete-profile", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fullName: fullName.trim(),
            password,
            role,
            city,
            categorySlug: role === "TECHNICIAN" ? categorySlug : undefined,
          }),
        });
        const compData = (await compRes.json().catch(() => null)) as {
          ok?: boolean;
          redirectTo?: string;
          message?: string;
        } | null;

        if (!compRes.ok || !compData?.ok) {
          toast.error(compData?.message ?? "نەتوانرا هەژمارەکە تەواو بکرێت");
          return;
        }
        toast.success(compData.message ?? "هەژمارەکەت دروست کرا");
        router.push(redirectUrl || compData.redirectTo || "/dashboard");
        router.refresh();
        return;
      }

      toast.success(data.message ?? "بە سەرکەوتوویی چوویتە ژوورەوە");
      router.push(redirectUrl || data.redirectTo || "/dashboard");
      router.refresh();
    } catch {
      toast.error("هەڵەی پەیوەندی ڕوویدا");
    } finally {
      setBusy(false);
    }
  };

  const handleDigitChange = (idx: number, raw: string) => {
    const cleaned = raw.replace(/\D/g, "");
    if (cleaned.length > 1) {
      const next = ["", "", "", "", "", ""];
      for (let i = 0; i < 6 && i < cleaned.length; i++) next[i] = cleaned[i];
      setDigits(next);
      inputRefs.current[Math.min(cleaned.length, 5)]?.focus();
      if (cleaned.length >= 6) {
        if (mode === "forgot") void handleForgotVerifyOtp(next.join(""));
        else void handleVerifyOtp(next.join(""));
      }
      return;
    }
    const next = [...digits];
    next[idx] = cleaned;
    setDigits(next);
    if (cleaned && idx < 5) inputRefs.current[idx + 1]?.focus();
    if (next.every((d) => d.length === 1)) {
      if (mode === "forgot") void handleForgotVerifyOtp(next.join(""));
      else void handleVerifyOtp(next.join(""));
    }
  };

  const handleDigitKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    }
  };

  const isOtpScreen = (mode === "login" && step === 2) || (mode === "register" && step === 3);

  const telegramConnectCard = telegramLinkUrl ? (
    <div className="grid gap-2.5 rounded-2xl border border-sky-200 bg-sky-50/70 p-3.5 text-center">
      <p className="text-xs leading-relaxed font-semibold text-sky-900">
        بۆ وەرگرتنی کۆد لە تێلەگرام، تەنها 1 جار کلیک لە دوگمەی خوارەوە بکە و لە تێلەگرام <b>Start</b> دابگرە، پاشان دووبارە کلیک لە بەردەوامبوون بکە:
      </p>
      <a
        href={telegramLinkUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-sky-500 px-4 text-xs font-bold text-white shadow-sm transition-all hover:bg-sky-600"
      >
        <Send className="size-3.5" />
        بەستنەوەی تێلەگرام (@xerakar_otp_bot)
      </a>
    </div>
  ) : null;

  return (
    <div className="grid w-full gap-5">
      {/* ==================== LOGIN STEP 1: Phone + Password ==================== */}
      {mode === "login" && step === 1 && (
        <form onSubmit={handleLoginPassword} className="grid gap-4">
          <div className="space-y-1 text-center">
            <h1 className="text-xl font-bold tracking-tight text-navy sm:text-2xl">چوونەژوورەوە بە تێلەگرام</h1>
            <p className="text-xs text-slate-500">ژمارە مۆبایل و وشەی نهێنیت بنووسە، پاشان کۆدی 1 خولەکی بۆ تێلەگرامت دێت.</p>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="login-phone" className="text-xs font-bold text-slate-700">ژمارەی مۆبایل</Label>
            <div className="relative">
              <Phone className="pointer-events-none absolute inset-y-0 start-3.5 my-auto size-4 text-slate-400" />
              <Input
                id="login-phone"
                type="tel"
                inputMode="numeric"
                dir="ltr"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0771 977 6307"
                className="h-12 rounded-2xl border-slate-200 bg-slate-50/70 ps-10 pe-4 text-start font-medium text-navy tabular-nums focus:border-brand focus:bg-white"
              />
            </div>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="login-pw" className="text-xs font-bold text-slate-700">وشەی نهێنی</Label>
            <div className="relative">
              <Lock className="pointer-events-none absolute inset-y-0 start-3.5 my-auto size-4 text-slate-400" />
              <Input
                id="login-pw"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="وشەی نهێنیەکەت بنووسە"
                className="h-12 rounded-2xl border-slate-200 bg-slate-50/70 ps-10 pe-10 text-navy focus:border-brand focus:bg-white"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label="پیشاندانی وشەی نهێنی"
                className="absolute inset-y-0 end-3.5 my-auto text-slate-400 hover:text-navy"
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
            <div className="flex justify-start pt-0.5">
              <button
                type="button"
                onClick={() => switchMode("forgot")}
                className="text-xs font-bold text-brand hover:underline"
              >
                وشەی نهێنیت لەبیرچووەتەوە؟
              </button>
            </div>
          </div>

          {telegramConnectCard}

          <Button
            type="submit"
            disabled={busy}
            className="mt-1 h-12 w-full rounded-full bg-brand text-sm font-bold text-white shadow-lg shadow-brand/25 hover:bg-brand-600"
          >
            {busy ? <Loader2 className="size-4 animate-spin" /> : channel === "telegram" ? <Send className="size-4" /> : <MessageCircle className="size-4" />}
            {busy ? "ناردنی کۆد..." : "بەردەوامبوون"}
          </Button>

          <p className="pt-1 text-center text-xs text-slate-500">
            هەژمارت نییە؟{" "}
            <button
              type="button"
              onClick={() => switchMode("register")}
              className="font-bold text-brand hover:underline"
            >
              تۆماربوون
            </button>
          </p>
        </form>
      )}

      {/* ==================== REGISTER STEP 1: Name + Strong Password + Role ==================== */}
      {mode === "register" && step === 1 && (
        <form onSubmit={handleRegisterStep1} className="grid gap-3.5">
          <div className="space-y-1 text-center">
            <h1 className="text-xl font-bold tracking-tight text-navy sm:text-2xl">دروستکردنی هەژماری نوێ</h1>
            <p className="text-xs text-slate-500">هەنگاوی 1 لە 2 — ناو، وشەی نهێنیی بەهێز و ڕۆڵەکەت دیاری بکە.</p>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="reg-name" className="text-xs font-bold text-slate-700">ناوی تەواو *</Label>
            <Input
              id="reg-name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="بۆ نموونە: ئاراس محەمەد"
              className="h-11 rounded-2xl border-slate-200 bg-slate-50/70 px-4 text-navy focus:border-brand focus:bg-white"
            />
          </div>

          <div className="grid gap-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="reg-pw" className="text-xs font-bold text-slate-700">وشەی نهێنیی بەهێز *</Label>
              {strength.label && (
                <span className="text-[11px] font-bold text-slate-600">{strength.label}</span>
              )}
            </div>
            <div className="relative">
              <Lock className="pointer-events-none absolute inset-y-0 start-3.5 my-auto size-4 text-slate-400" />
              <Input
                id="reg-pw"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="لانیکەم 8 پیت (پیت + ژمارە)"
                className="h-11 rounded-2xl border-slate-200 bg-slate-50/70 ps-10 pe-10 text-navy focus:border-brand focus:bg-white"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label="پیشاندانی وشەی نهێنی"
                className="absolute inset-y-0 end-3.5 my-auto text-slate-400 hover:text-navy"
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
            {password && (
              <div className="grid grid-cols-4 gap-1 pt-0.5">
                {[1, 2, 3, 4].map((n) => (
                  <span key={n} className={cn("h-1 rounded-full transition-colors", n <= strength.score ? strength.color : "bg-slate-200")} />
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setRole("CUSTOMER")}
              className={cn(
                "flex items-center justify-center gap-2 rounded-2xl border-2 py-2.5 text-xs font-bold transition-all",
                role === "CUSTOMER" ? "border-brand bg-brand/8 text-navy" : "border-slate-200 bg-white text-slate-500",
              )}
            >
              <UserRound className="size-4 text-brand" />
              کڕیار
            </button>
            <button
              type="button"
              onClick={() => setRole("TECHNICIAN")}
              className={cn(
                "flex items-center justify-center gap-2 rounded-2xl border-2 py-2.5 text-xs font-bold transition-all",
                role === "TECHNICIAN" ? "border-brand bg-brand/8 text-navy" : "border-slate-200 bg-white text-slate-500",
              )}
            >
              <HardHat className="size-4 text-brand" />
              وەستا / تەکنیکار
            </button>
          </div>

          {role === "TECHNICIAN" && (
            <div className="grid grid-cols-2 gap-2">
              <Select value={city} onValueChange={setCity}>
                <SelectTrigger className="h-10! w-full rounded-xl border-slate-200 bg-slate-50/70">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent position="popper">
                  {CITIES.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={categorySlug} onValueChange={setCategorySlug}>
                <SelectTrigger className="h-10! w-full rounded-xl border-slate-200 bg-slate-50/70">
                  <SelectValue />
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
            </div>
          )}

          <Button type="submit" className="mt-1 h-12 w-full rounded-full bg-brand text-sm font-bold text-white shadow-lg shadow-brand/25 hover:bg-brand-600">
            هەنگاوی دواتر (ژمارە مۆبایل)
            <ArrowLeft className="size-4" />
          </Button>

          <p className="pt-1 text-center text-xs text-slate-500">
            پێشتر هەژمارت هەبووە؟{" "}
            <button
              type="button"
              onClick={() => switchMode("login")}
              className="font-bold text-brand hover:underline"
            >
              چوونەژوورەوە
            </button>
          </p>
        </form>
      )}

      {/* ==================== REGISTER STEP 2: Phone Number ==================== */}
      {mode === "register" && step === 2 && (
        <form onSubmit={handleRegisterSendOtp} className="grid gap-4">
          <div className="space-y-1 text-center">
            <h1 className="text-xl font-bold tracking-tight text-navy sm:text-2xl">ژمارە مۆبایلەکەت بنووسە</h1>
            <p className="text-xs text-slate-500">کۆدی 6 ژمارەیی ڕاستەوخۆ دەنێرین بۆ تێلەگرامەکەت (1 خولەک کار دەکات).</p>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="reg-phone" className="text-xs font-bold text-slate-700">ژمارەی مۆبایل (تێلەگرام) *</Label>
            <div className="relative">
              <Phone className="pointer-events-none absolute inset-y-0 start-3.5 my-auto size-4 text-slate-400" />
              <Input
                id="reg-phone"
                type="tel"
                inputMode="numeric"
                dir="ltr"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0771 977 6307"
                className="h-12 rounded-2xl border-slate-200 bg-slate-50/70 ps-10 pe-4 text-start font-medium text-navy tabular-nums focus:border-brand focus:bg-white"
              />
            </div>
          </div>

          {telegramConnectCard}

          <Button
            type="submit"
            disabled={busy}
            className="h-12 w-full rounded-full bg-brand text-sm font-bold text-white shadow-lg shadow-brand/25 hover:bg-brand-600"
          >
            {busy ? <Loader2 className="size-4 animate-spin" /> : channel === "telegram" ? <Send className="size-4" /> : <MessageCircle className="size-4" />}
            {busy ? "ناردنی کۆد..." : channel === "telegram" ? "ناردنی کۆدی تێلەگرام" : "ناردنی کۆدی واتسئەپ"}
          </Button>

          <button
            type="button"
            onClick={() => setStep(1)}
            className="mx-auto inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-navy"
          >
            <ArrowRight className="size-3.5" />
            گەڕانەوە بۆ ناو و وشەی نهێنی
          </button>
        </form>
      )}

      {/* ==================== FORGOT PASSWORD STEP 1: Phone ==================== */}
      {mode === "forgot" && step === 1 && (
        <form onSubmit={handleForgotSendOtp} className="grid gap-4">
          <div className="space-y-1 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-brand/10 text-brand">
              <Lock className="size-5" />
            </span>
            <h1 className="text-xl font-bold tracking-tight text-navy sm:text-2xl">گۆڕینی وشەی نهێنی</h1>
            <p className="text-xs text-slate-500">
              ژمارە مۆبایلەکەت بنووسە تا کۆدی 1 خولەکیی پشتڕاستکردنەوە بۆ تێلەگرامت بنێرین.
            </p>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="forgot-phone" className="text-xs font-bold text-slate-700">ژمارەی مۆبایل</Label>
            <div className="relative">
              <Phone className="pointer-events-none absolute inset-y-0 start-3.5 my-auto size-4 text-slate-400" />
              <Input
                id="forgot-phone"
                type="tel"
                inputMode="numeric"
                dir="ltr"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0771 977 6307"
                className="h-12 rounded-2xl border-slate-200 bg-slate-50/70 ps-10 pe-4 text-start font-medium text-navy tabular-nums focus:border-brand focus:bg-white"
              />
            </div>
          </div>

          {telegramConnectCard}

          <Button
            type="submit"
            disabled={busy}
            className="h-12 w-full rounded-full bg-brand text-sm font-bold text-white shadow-lg shadow-brand/25 hover:bg-brand-600"
          >
            {busy ? <Loader2 className="size-4 animate-spin" /> : channel === "telegram" ? <Send className="size-4" /> : <MessageCircle className="size-4" />}
            {busy ? "ناردنی کۆد..." : channel === "telegram" ? "ناردنی کۆدی تێلەگرام" : "ناردنی کۆدی واتسئەپ"}
          </Button>

          <button
            type="button"
            onClick={() => switchMode("login")}
            className="inline-flex items-center justify-center gap-1 text-xs font-semibold text-slate-500 hover:text-navy"
          >
            <ArrowRight className="size-3.5" />
            گەڕانەوە بۆ چوونەژوورەوە
          </button>
        </form>
      )}

      {/* ==================== FORGOT PASSWORD STEP 2: OTP ONLY ==================== */}
      {mode === "forgot" && step === 2 && (
        <div className="grid gap-5">
          <div className="space-y-1.5 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-sky-500/12 text-sky-600">
              <Send className="size-6" />
            </span>
            <h1 className="text-xl font-bold tracking-tight text-navy sm:text-2xl">کۆدی تێلەگرامەکە بنووسە</h1>
            <p className="text-xs text-slate-500">
              کۆدی 6 ژمارەیی بۆ تێلەگرامی{" "}
              <span dir="ltr" className="font-bold text-navy tabular-nums">{phone}</span>{" "}
              نێردرا (بۆ ماوەی 1 خولەک کار دەکات).
            </p>
          </div>

          <div dir="ltr" className="flex items-center justify-center gap-2 sm:gap-2.5">
            {digits.map((d, i) => (
              <input
                key={i}
                ref={(el) => {
                  inputRefs.current[i] = el;
                }}
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={d}
                onChange={(e) => handleDigitChange(i, e.target.value)}
                onKeyDown={(e) => handleDigitKeyDown(i, e)}
                aria-label={`ژمارەی ${i + 1}`}
                className={cn(
                  "h-13 w-11 rounded-2xl border-2 text-center font-mono text-xl font-bold outline-none transition-all duration-150 sm:h-14 sm:w-12",
                  d
                    ? "border-brand/60 bg-brand/[0.04] text-navy shadow-xs"
                    : "border-slate-200 bg-slate-50/70 text-navy",
                  "focus:border-brand focus:bg-white focus:ring-4 focus:ring-brand/12",
                )}
              />
            ))}
          </div>

          <Button
            type="button"
            disabled={busy || digits.some((d) => !d)}
            onClick={() => handleForgotVerifyOtp()}
            className="h-12 w-full rounded-full bg-brand text-sm font-bold text-white shadow-lg shadow-brand/25 hover:bg-brand-600"
          >
            {busy ? <Loader2 className="size-4 animate-spin" /> : <ArrowLeft className="size-4" />}
            {busy ? "پشکنین..." : "پشتڕاستکردنەوەی کۆد"}
          </Button>

          <div className="flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="inline-flex items-center gap-1 font-semibold text-slate-500 hover:text-navy"
            >
              <ArrowRight className="size-3.5" />
              گەڕانەوە
            </button>

            <button
              type="button"
              disabled={countdown > 0 || busy}
              onClick={() => handleForgotSendOtp()}
              className="inline-flex items-center gap-1 font-bold text-brand disabled:text-slate-400"
            >
              <RefreshCw className={cn("size-3.5", busy && "animate-spin")} />
              {countdown > 0 ? `دووبارە ناردن (${countdown}s)` : "دووبارە ناردنی کۆد"}
            </button>
          </div>
        </div>
      )}

      {/* ==================== FORGOT PASSWORD STEP 3: NEW PASSWORD ONLY ==================== */}
      {mode === "forgot" && step === 3 && (
        <form onSubmit={handleResetPassword} className="grid gap-4">
          <div className="space-y-1 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-emerald-500/12 text-emerald-600">
              <CheckCircle2 className="size-6" />
            </span>
            <h1 className="text-xl font-bold tracking-tight text-navy sm:text-2xl">وشەی نهێنیی نوێ بنووسە</h1>
            <p className="text-xs text-slate-500">
              کۆدەکە پشتڕاست کرایەوە! ئێستا وشەی نهێنییەکی نوێ و بەهێز بۆ هەژمارەکەت دابنێ.
            </p>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="reset-pw" className="text-xs font-bold text-slate-700">وشەی نهێنیی نوێ</Label>
            <div className="relative">
              <Lock className="pointer-events-none absolute inset-y-0 start-3.5 my-auto size-4 text-slate-400" />
              <Input
                id="reset-pw"
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                autoFocus
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="لانیکەم 8 پیت (پیت و ژمارە)"
                className="h-12 rounded-2xl border-slate-200 bg-slate-50/70 ps-10 pe-10 text-navy focus:border-brand focus:bg-white"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute inset-y-0 end-3 my-auto text-slate-400 hover:text-navy"
                aria-label="پیشاندان یان شاردنەوەی وشەی نهێنی"
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
            {password && (
              <div className="mt-1 space-y-1">
                <div className="flex gap-1">
                  {[1, 2, 3, 4].map((lvl) => (
                    <span
                      key={lvl}
                      className={cn(
                        "h-1.5 flex-1 rounded-full transition-colors",
                        strength.score >= lvl ? strength.color : "bg-slate-200",
                      )}
                    />
                  ))}
                </div>
                <p className="text-[11px] font-semibold text-slate-500">هێزی وشەی نهێنی: {strength.label}</p>
              </div>
            )}
          </div>

          <Button
            type="submit"
            disabled={busy || password.length < 8}
            className="h-12 w-full rounded-2xl bg-brand text-sm font-bold text-white shadow-lg shadow-brand/25 hover:bg-brand-600"
          >
            {busy ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />}
            {busy ? "گۆڕینی وشەی نهێنی..." : "گۆڕینی وشەی نهێنی و چوونەژوورەوە"}
          </Button>
        </form>
      )}

      {/* ==================== OTP VERIFICATION (Login Step 2 & Register Step 3) ==================== */}
      {isOtpScreen && (
        <div className="grid gap-5">
          <div className="space-y-1.5 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-sky-500/12 text-sky-600">
              <Send className="size-6" />
            </span>
            <h1 className="text-xl font-bold tracking-tight text-navy sm:text-2xl">کۆدی تێلەگرامەکە بنووسە</h1>
            <p className="text-xs text-slate-500">
              کۆدی 6 ژمارەیی بۆ تێلەگرامی{" "}
              <span dir="ltr" className="font-bold text-navy tabular-nums">{phone}</span>{" "}
              نێردرا (بۆ ماوەی 1 خولەک کار دەکات).
            </p>
          </div>

          <div dir="ltr" className="flex items-center justify-center gap-2 sm:gap-2.5">
            {digits.map((d, i) => (
              <input
                key={i}
                ref={(el) => {
                  inputRefs.current[i] = el;
                }}
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={d}
                onChange={(e) => handleDigitChange(i, e.target.value)}
                onKeyDown={(e) => handleDigitKeyDown(i, e)}
                aria-label={`ژمارەی ${i + 1}`}
                className={cn(
                  "h-13 w-11 rounded-2xl border-2 text-center font-mono text-xl font-bold outline-none transition-all duration-150 sm:h-14 sm:w-12",
                  d
                    ? "border-brand/60 bg-brand/[0.04] text-navy shadow-xs"
                    : "border-slate-200 bg-slate-50/70 text-navy",
                  "focus:border-brand focus:bg-white focus:ring-4 focus:ring-brand/12",
                )}
              />
            ))}
          </div>

          <Button
            type="button"
            disabled={busy || digits.some((d) => !d)}
            onClick={() => handleVerifyOtp()}
            className="h-12 w-full rounded-full bg-brand text-sm font-bold text-white shadow-lg shadow-brand/25 hover:bg-brand-600"
          >
            {busy ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />}
            {busy ? "پشکنین..." : "پشتڕاستکردنەوە و چوونەژوورەوە"}
          </Button>

          <div className="flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={() => setStep(mode === "login" ? 1 : 2)}
              className="inline-flex items-center gap-1 font-semibold text-slate-500 hover:text-navy"
            >
              <ArrowRight className="size-3.5" />
              گەڕانەوە
            </button>

            <button
              type="button"
              disabled={countdown > 0 || busy}
              onClick={() => (mode === "login" ? handleLoginPassword() : handleRegisterSendOtp())}
              className="inline-flex items-center gap-1 font-bold text-brand disabled:text-slate-400"
            >
              <RefreshCw className={cn("size-3.5", busy && "animate-spin")} />
              {countdown > 0 ? `دووبارە ناردن (${countdown}s)` : "دووبارە ناردنی کۆد"}
            </button>
          </div>
        </div>
      )}

      <p className="flex items-center justify-center gap-1.5 pt-1 text-center text-[11px] text-slate-400">
        <ShieldCheck className="size-3.5 text-brand" />
        پارێزراوە بە پشتڕاستکردنەوەی دوو-قۆناغیی تێلەگرام (2FA)
      </p>
    </div>
  );
}
