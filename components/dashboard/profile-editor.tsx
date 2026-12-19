"use client";

import { CheckCircle2, Loader2, Mail, Phone, Save, ShieldCheck, UserRound, Wrench } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AvatarUpload } from "@/components/shared/avatar-upload";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useFormAction } from "@/hooks/use-form-action";
import { updateMyProfileAction } from "@/lib/actions/profile";
import { CITIES, ROLE_LABELS } from "@/lib/constants";
import type { ActionState, SessionUser } from "@/lib/types";

const initialState: ActionState = { ok: false, message: "" };

interface TechProfileData {
  city: string;
  serviceArea: string;
  bio: string | null;
  yearsOfExperience: number;
  baseVisitFee: number;
  isVerified: boolean;
}

interface ProfileEditorProps {
  user: SessionUser;
  technicianProfile?: TechProfileData | null;
}

export function ProfileEditor({ user, technicianProfile }: ProfileEditorProps) {
  const { state, onSubmit, pending, errors } = useFormAction(updateMyProfileAction, initialState);
  const [city, setCity] = useState(technicianProfile?.city ?? CITIES[0]);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(user.avatarUrl);

  useEffect(() => {
    if (!state.message) return;
    if (state.ok) toast.success(state.message);
    else toast.error(state.message);
  }, [state]);

  return (
    <div className="mx-auto w-full max-w-2xl pb-10">
      {/* Page Title */}
      <div className="mb-5 px-1">
        <h1 className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">پڕۆفایل و ڕێکخستنەکان</h1>
        <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
          وێنە، ناو و زانیارییەکانی هەژمارەکەت لێرەوە بەڕێوەببە.
        </p>
      </div>

      {/* Single Clean Minimalist Card */}
      <form
        onSubmit={onSubmit}
        noValidate
        className="overflow-hidden rounded-3xl border border-border/80 bg-white shadow-xs dark:border-white/12 dark:bg-zinc-950"
      >
        {/* Identity & Avatar Section */}
        <div className="flex flex-col items-center gap-4 border-b border-border/60 bg-muted/20 p-6 text-center sm:flex-row sm:text-start dark:bg-zinc-900/30">
          <UserAvatar
            name={user.fullName}
            src={avatarUrl}
            className="size-20 shrink-0 shadow-sm ring-2 ring-brand/20"
            fallbackClassName="bg-brand text-xl font-bold text-white"
          />

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <h2 className="truncate text-lg font-bold text-foreground">{user.fullName}</h2>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand/10 px-2.5 py-0.5 text-[11px] font-bold text-brand dark:bg-brand/20 dark:text-[#7da0ff]">
                <ShieldCheck className="size-3" />
                {ROLE_LABELS[user.role]}
              </span>
              {technicianProfile && (
                <span
                  className={
                    technicianProfile.isVerified
                      ? "inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300"
                      : "inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-bold text-amber-700 dark:text-amber-300"
                  }
                >
                  <CheckCircle2 className="size-3" />
                  {technicianProfile.isVerified ? "پشتڕاستکراوە" : "چاوەڕێی پەسەندکردن"}
                </span>
              )}
            </div>
            <p dir="ltr" className="mt-1 truncate text-xs text-muted-foreground sm:w-fit">
              {user.email}
            </p>
            <div className="mt-3 flex justify-center sm:justify-start">
              <AvatarUpload
                name={user.fullName}
                value={avatarUrl}
                onChange={setAvatarUrl}
                autoSaveSelf
                compact
              />
            </div>
          </div>
        </div>

        {/* Form Fields */}
        <div className="grid gap-5 p-5 sm:p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="fullName" className="text-xs font-semibold text-foreground/85">
                ناوی تەواو
              </Label>
              <div className="relative">
                <UserRound className="pointer-events-none absolute inset-y-0 start-3.5 my-auto size-4 text-muted-foreground/70" />
                <Input
                  id="fullName"
                  name="fullName"
                  required
                  defaultValue={user.fullName}
                  placeholder="ناوی تەواوت بنووسە"
                  className="h-11 rounded-xl border-border/80 bg-transparent ps-10 text-sm focus:border-brand"
                />
              </div>
              {errors.fullName && <p className="text-xs font-medium text-rose-600">{errors.fullName}</p>}
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="phone" className="text-xs font-semibold text-foreground/85">
                ژمارەی مۆبایل
              </Label>
              <div className="relative">
                <Phone className="pointer-events-none absolute inset-y-0 start-3.5 my-auto size-4 text-muted-foreground/70" />
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  inputMode="numeric"
                  dir="ltr"
                  required
                  defaultValue={user.phone}
                  placeholder="07XX XXX XXXX"
                  className="h-11 rounded-xl border-border/80 bg-transparent ps-10 text-start text-sm tabular-nums focus:border-brand"
                />
              </div>
              {errors.phone && <p className="text-xs font-medium text-rose-600">{errors.phone}</p>}
            </div>
          </div>

          <div className="grid gap-1.5">
            <Label className="text-xs font-semibold text-muted-foreground">ئیمەیڵ</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute inset-y-0 start-3.5 my-auto size-4 text-muted-foreground/60" />
              <Input
                value={user.email}
                disabled
                dir="ltr"
                className="h-11 rounded-xl border-border/60 bg-muted/40 ps-10 text-start text-sm text-muted-foreground"
              />
            </div>
          </div>

          {technicianProfile && (
            <div className="grid gap-4 border-t border-border/60 pt-5">
              <div className="flex items-center gap-2 text-sm font-bold text-foreground">
                <Wrench className="size-4 text-brand" />
                زانیارییەکانی تەکنیکار
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="grid gap-1.5">
                  <Label htmlFor="city" className="text-xs font-semibold text-foreground/85">
                    شار
                  </Label>
                  <Input
                    id="city"
                    name="city"
                    list="kurdistan-cities-profile"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="شار هەڵبژێرە یان بینووسە..."
                    className="h-11 rounded-xl border-border/80 bg-transparent text-sm focus:border-brand"
                  />
                  <datalist id="kurdistan-cities-profile">
                    {CITIES.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </div>

                <div className="grid gap-1.5">
                  <Label htmlFor="serviceArea" className="text-xs font-semibold text-foreground/85">
                    ناوچەی کارکردن
                  </Label>
                  <Input
                    id="serviceArea"
                    name="serviceArea"
                    defaultValue={technicianProfile.serviceArea}
                    placeholder="بۆ نموونە: سەنتەری شار"
                    className="h-11 rounded-xl border-border/80 bg-transparent text-sm focus:border-brand"
                  />
                </div>

                <div className="grid gap-1.5">
                  <Label htmlFor="yearsOfExperience" className="text-xs font-semibold text-foreground/85">
                    ساڵانی ئەزموون
                  </Label>
                  <Input
                    id="yearsOfExperience"
                    name="yearsOfExperience"
                    type="number"
                    min={0}
                    max={60}
                    dir="ltr"
                    defaultValue={technicianProfile.yearsOfExperience}
                    className="h-11 rounded-xl border-border/80 bg-transparent text-start text-sm tabular-nums focus:border-brand"
                  />
                </div>

                <div className="grid gap-1.5">
                  <Label htmlFor="baseVisitFee" className="text-xs font-semibold text-foreground/85">
                    کرێی پشکنین (د.ع)
                  </Label>
                  <Input
                    id="baseVisitFee"
                    name="baseVisitFee"
                    type="number"
                    min={0}
                    step={1000}
                    dir="ltr"
                    defaultValue={technicianProfile.baseVisitFee}
                    className="h-11 rounded-xl border-border/80 bg-transparent text-start text-sm tabular-nums focus:border-brand"
                  />
                </div>
              </div>

              <div className="grid gap-1.5">
                <Label htmlFor="bio" className="text-xs font-semibold text-foreground/85">
                  وەسف و ئەزموونی کار
                </Label>
                <Textarea
                  id="bio"
                  name="bio"
                  rows={3}
                  defaultValue={technicianProfile.bio ?? ""}
                  placeholder="بە کورتی باسی شارەزایی و ئەزموونەکەت بکە..."
                  className="rounded-xl border-border/80 bg-transparent text-sm focus:border-brand"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer Action Bar */}
        <div className="flex justify-end border-t border-border/60 bg-muted/20 px-5 py-4 sm:px-6 dark:bg-zinc-900/30">
          <Button
            type="submit"
            disabled={pending}
            className="h-11 w-full rounded-xl bg-brand px-6 text-sm font-bold text-white shadow-xs transition-all hover:bg-brand-600 active:scale-[0.99] sm:w-auto"
          >
            {pending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            {pending ? "پاشەکەوتکردن..." : "پاشەکەوتکردنی گۆڕانکارییەکان"}
          </Button>
        </div>
      </form>
    </div>
  );
}
