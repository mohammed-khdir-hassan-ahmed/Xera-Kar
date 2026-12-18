"use client";

import { CheckCircle2, Loader2, Mail, Phone, Save, ShieldCheck, UserRound, Wrench } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AvatarUpload } from "@/components/shared/avatar-upload";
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

  useEffect(() => {
    if (!state.message) return;
    if (state.ok) toast.success(state.message);
    else toast.error(state.message);
  }, [state]);

  return (
    <div className="mx-auto grid w-full max-w-2xl gap-6">
      {/* Header & Avatar Card */}
      <div className="rounded-3xl border border-border/80 bg-white p-6 shadow-xs dark:border-white/12 dark:bg-zinc-950">
        <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
          <AvatarUpload name={user.fullName} value={user.avatarUrl} autoSaveSelf />
          <div className="min-w-0 flex-1 text-center sm:text-start">
            <h1 className="text-xl font-extrabold tracking-tight text-foreground">{user.fullName}</h1>
            <p dir="ltr" className="mt-0.5 text-xs text-muted-foreground sm:text-end sm:w-fit">
              {user.email}
            </p>
            <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <span className="inline-flex items-center gap-1 rounded-full bg-brand/12 px-3 py-1 text-xs font-bold text-brand dark:bg-brand/25 dark:text-[#7da0ff]">
                <ShieldCheck className="size-3.5" />
                {ROLE_LABELS[user.role]}
              </span>
              {technicianProfile && (
                <span
                  className={
                    technicianProfile.isVerified
                      ? "inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300"
                      : "inline-flex items-center gap-1 rounded-full bg-amber-500/12 px-3 py-1 text-xs font-bold text-amber-700 dark:text-amber-300"
                  }
                >
                  <CheckCircle2 className="size-3.5" />
                  {technicianProfile.isVerified ? "پشتڕاستکراوە" : "چاوەڕێی پەسەندکردن"}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Edit Form Card */}
      <form
        onSubmit={onSubmit}
        noValidate
        className="grid gap-5 rounded-3xl border border-border/80 bg-white p-6 shadow-xs dark:border-white/12 dark:bg-zinc-950"
      >
        <div className="flex items-center gap-2 border-b border-border/60 pb-3">
          <UserRound className="size-4 text-brand" />
          <h2 className="text-base font-bold text-foreground">زانیارییە کەسییەکان</h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-1.5">
            <Label htmlFor="fullName" className="text-xs font-bold">ناوی تەواو</Label>
            <Input
              id="fullName"
              name="fullName"
              required
              defaultValue={user.fullName}
              placeholder="ناوی تەواوت بنووسە"
              className="h-11 rounded-2xl"
            />
            {errors.fullName && <p className="text-xs font-medium text-rose-600">{errors.fullName}</p>}
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="phone" className="text-xs font-bold">ژمارەی مۆبایل</Label>
            <div className="relative">
              <Phone className="pointer-events-none absolute inset-y-0 start-3.5 my-auto size-4 text-muted-foreground" />
              <Input
                id="phone"
                name="phone"
                type="tel"
                inputMode="numeric"
                dir="ltr"
                required
                defaultValue={user.phone}
                placeholder="07XX XXX XXXX"
                className="h-11 rounded-2xl ps-10 text-start tabular-nums"
              />
            </div>
            {errors.phone && <p className="text-xs font-medium text-rose-600">{errors.phone}</p>}
          </div>
        </div>

        <div className="grid gap-1.5">
          <Label className="text-xs font-bold text-muted-foreground">ئیمەیڵ (ناگۆڕدرێت)</Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute inset-y-0 start-3.5 my-auto size-4 text-muted-foreground" />
            <Input
              value={user.email}
              disabled
              dir="ltr"
              className="h-11 rounded-2xl bg-muted/50 ps-10 text-start text-muted-foreground"
            />
          </div>
        </div>

        {technicianProfile && (
          <>
            <div className="mt-2 flex items-center gap-2 border-b border-border/60 pb-3">
              <Wrench className="size-4 text-brand" />
              <h2 className="text-base font-bold text-foreground">زانیارییەکانی تەکنیکار</h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <Label htmlFor="city" className="text-xs font-bold">شار</Label>
                <Select name="city" value={city} onValueChange={setCity}>
                  <SelectTrigger id="city" className="h-11 rounded-2xl">
                    <SelectValue placeholder="شار هەڵبژێرە" />
                  </SelectTrigger>
                  <SelectContent position="popper">
                    {CITIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-1.5">
                <Label htmlFor="serviceArea" className="text-xs font-bold">ناوچەی کارکردن</Label>
                <Input
                  id="serviceArea"
                  name="serviceArea"
                  defaultValue={technicianProfile.serviceArea}
                  placeholder="بۆ نموونە: سەنتەری شار"
                  className="h-11 rounded-2xl"
                />
              </div>

              <div className="grid gap-1.5">
                <Label htmlFor="yearsOfExperience" className="text-xs font-bold">ساڵانی ئەزموون</Label>
                <Input
                  id="yearsOfExperience"
                  name="yearsOfExperience"
                  type="number"
                  min={0}
                  max={60}
                  dir="ltr"
                  defaultValue={technicianProfile.yearsOfExperience}
                  className="h-11 rounded-2xl text-start tabular-nums"
                />
              </div>

              <div className="grid gap-1.5">
                <Label htmlFor="baseVisitFee" className="text-xs font-bold">کرێی پشکنین (د.ع)</Label>
                <Input
                  id="baseVisitFee"
                  name="baseVisitFee"
                  type="number"
                  min={0}
                  step={1000}
                  dir="ltr"
                  defaultValue={technicianProfile.baseVisitFee}
                  className="h-11 rounded-2xl text-start tabular-nums"
                />
              </div>
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="bio" className="text-xs font-bold">وەسف و ئەزموونی کار</Label>
              <Textarea
                id="bio"
                name="bio"
                rows={3}
                defaultValue={technicianProfile.bio ?? ""}
                placeholder="بە کورتی باسی شارەزایی و ئەزموونەکەت بکە..."
                className="rounded-2xl"
              />
            </div>
          </>
        )}

        <div className="flex justify-end pt-2">
          <Button
            type="submit"
            disabled={pending}
            className="h-11 rounded-full bg-brand px-6 text-sm font-bold text-white shadow-sm shadow-brand/25 hover:bg-brand-600"
          >
            {pending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            {pending ? "پاشەکەوتکردن..." : "پاشەکەوتکردنی گۆڕانکارییەکان"}
          </Button>
        </div>
      </form>
    </div>
  );
}
