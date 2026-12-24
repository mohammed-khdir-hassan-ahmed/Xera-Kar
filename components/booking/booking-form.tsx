"use client";

import Link from "next/link";
import {
  BadgeCheck,
  CalendarClock,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  Plus,
  Receipt,
  Send,
  ShieldCheck,
  Siren,
  Sparkles,
  X,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { BookingSuccessDialog } from "@/components/booking/booking-success-dialog";
import { ProblemImageUpload } from "@/components/booking/problem-image-upload";
import { CategoryIcon } from "@/components/shared/category-icon";
import { FormAlert } from "@/components/shared/form-alert";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Rating } from "@/components/shared/rating";
import { UserAvatar } from "@/components/shared/user-avatar";
import { useFormAction } from "@/hooks/use-form-action";
import { createBookingAction, type BookingState } from "@/lib/actions/bookings";
import { CITIES, URGENCY_META } from "@/lib/constants";
import { formatPrice, formatPriceRange } from "@/lib/format";
import type { AddressView, CategoryView, ServiceView, TechnicianView, UrgencyLevel } from "@/lib/types";
import { cn } from "@/lib/utils";
import { bookingSchema, NEW_ADDRESS } from "@/lib/validations";

const MAX_DESCRIPTION = 1000;
const initialState: BookingState = { ok: false, message: "" };

const TIME_PRESETS = [
  { label: "بەیانی (09:00)", value: "09:00" },
  { label: "نیوەڕۆ (13:00)", value: "13:00" },
  { label: "دوانیوەڕۆ (16:00)", value: "16:00" },
  { label: "ئێوارە (19:00)", value: "19:00" },
] as const;

const PROBLEM_SUGGESTIONS: Record<string, string[]> = {
  plumbing: ["دزەکردنی ئاو لە ژێر سینک", "گیرانی بۆری ئاوەڕۆ", "چاککردنی ماتۆڕی ئاو"],
  electrical: ["پچڕانی کارەبا یان شۆرتی سویچ", "بەستنی گڵۆپ و سۆکێت", "پشکنینی بۆردی کارەبا"],
  it: ["خاوبوونەوەی ئینتەرنێت و ڕاوتەر", "فۆڕمات و چاککردنەوەی کۆمپیوتەر", "بەستنی کامێرای چاودێری"],
  ac: ["سپلیت سارد ناکات", "پاککردنەوە و شۆردنی سپلیت", "تێکردنی غازی سپلیت"],
};

const tileClass =
  "relative flex cursor-pointer rounded-2xl border border-border/80 bg-white transition-all hover:border-brand/40 has-data-[state=checked]:border-brand has-data-[state=checked]:bg-brand/6 has-data-[state=checked]:ring-1 has-data-[state=checked]:ring-brand dark:border-white/12 dark:bg-zinc-950 dark:has-data-[state=checked]:bg-brand/15";

function offsetIsoDate(daysFromToday: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

interface BookingFormProps {
  categories: CategoryView[];
  services: ServiceView[];
  addresses: AddressView[];
  /** Pre-selected technician (from `/book?technician=...`). */
  technician?: TechnicianView | null;
  defaultServiceId?: string;
}

export function BookingForm({ categories, services, addresses, technician, defaultServiceId }: BookingFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const { state, onSubmit, pending, errors } = useFormAction(createBookingAction, initialState, bookingSchema);

  const [selectedTechnician, setSelectedTechnician] = useState(technician ?? null);

  const technicianPrices = useMemo(
    () => new Map(selectedTechnician?.services.map((s) => [s.id, s.customPrice]) ?? []),
    [selectedTechnician],
  );
  const availableServices = selectedTechnician ? services.filter((s) => technicianPrices.has(s.id)) : services;
  const availableCategories = categories.filter((c) => availableServices.some((s) => s.categorySlug === c.slug));

  const initialService = availableServices.find((s) => s.id === defaultServiceId);
  const [categorySlug, setCategorySlug] = useState(initialService?.categorySlug ?? availableCategories[0]?.slug ?? "");
  const [serviceId, setServiceId] = useState(initialService?.id ?? "");
  const [problem, setProblem] = useState(state.values?.problemDescription ?? "");
  const [addressId, setAddressId] = useState(addresses[0]?.id ?? NEW_ADDRESS);
  const [city, setCity] = useState(state.values?.city ?? "");
  const [district, setDistrict] = useState(state.values?.district ?? "");
  const [urgency, setUrgency] = useState<UrgencyLevel>("NORMAL");
  const [scheduledDate, setScheduledDate] = useState(state.values?.scheduledDate ?? "");
  const [scheduledTime, setScheduledTime] = useState(state.values?.scheduledTime ?? "");
  const [dismissedCode, setDismissedCode] = useState<string | undefined>();

  const categoryServices = availableServices.filter((s) => s.categorySlug === categorySlug);
  const selectedService = availableServices.find((s) => s.id === serviceId) ?? null;
  const selectedSavedAddress = addresses.find((a) => a.id === addressId) ?? null;
  const successOpen = state.ok && !!state.bookingCode && state.bookingCode !== dismissedCode;

  const suggestions = PROBLEM_SUGGESTIONS[categorySlug] ?? [];

  const resetForm = () => {
    formRef.current?.reset();
    setServiceId("");
    setProblem("");
    setUrgency("NORMAL");
    setScheduledDate("");
    setScheduledTime("");
  };

  return (
    <>
      <div className="grid items-start gap-8 lg:grid-cols-[1fr_340px]">
        <form id="xerakar-booking-form" ref={formRef} onSubmit={onSubmit} noValidate className="grid gap-6">
          {!state.ok && <FormAlert state={state} />}

          {selectedTechnician && (
            <SelectedTechnician technician={selectedTechnician} onRemove={() => setSelectedTechnician(null)} />
          )}
          <input type="hidden" name="technicianId" value={selectedTechnician?.id ?? ""} />

          {/* 1. Service */}
          <FormSection
            step={1}
            done={Boolean(serviceId)}
            title="جۆری خزمەتگوزاری"
            description="پۆلێن و ئەو کارەی پێویستتە هەڵبژێرە."
          >
            <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="tablist" aria-label="پۆلێنەکان">
              {availableCategories.map((c) => {
                const active = categorySlug === c.slug;
                return (
                  <button
                    key={c.slug}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setCategorySlug(c.slug);
                      setServiceId("");
                    }}
                    className={cn(
                      "inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-all",
                      active
                        ? "border-brand bg-brand text-white shadow-sm shadow-brand/25"
                        : "border-border/80 bg-white text-muted-foreground hover:border-brand/40 hover:text-foreground dark:border-white/12 dark:bg-zinc-900",
                    )}
                  >
                    <CategoryIcon name={c.iconName} className={cn("size-4", active ? "text-white" : "text-brand dark:text-[#6b8eff]")} />
                    {c.nameKu}
                  </button>
                );
              })}
            </div>

            {categoryServices.length === 0 ? (
              <p className="rounded-2xl bg-muted/60 p-4 text-sm text-muted-foreground dark:bg-zinc-900">
                هیچ خزمەتگوزارییەک لەم پۆلێنەدا بەردەست نییە.
              </p>
            ) : (
              <RadioGroup
                name="serviceId"
                value={serviceId}
                onValueChange={setServiceId}
                className="grid gap-3 sm:grid-cols-2"
                aria-label="خزمەتگوزاری"
                aria-invalid={errors.serviceId ? true : undefined}
              >
                {categoryServices.map((service) => {
                  const custom = technicianPrices.get(service.id);
                  return (
                    <Label key={service.id} htmlFor={`service-${service.id}`} className={cn(tileClass, "flex-col items-start gap-2 p-4")}>
                      <RadioGroupItem id={`service-${service.id}`} value={service.id} className="absolute top-4 end-4" />
                      <span className="pe-6 text-sm font-bold text-foreground">{service.titleKu}</span>
                      {service.descriptionKu && (
                        <span className="text-xs leading-relaxed font-normal text-muted-foreground">{service.descriptionKu}</span>
                      )}
                      <span className="mt-auto flex w-full items-center justify-between gap-2 border-t border-border/60 pt-2.5 text-xs dark:border-white/10">
                        <span className="font-bold text-brand tabular-nums dark:text-[#7da0ff]">
                          {custom != null
                            ? formatPrice(custom, service.currency)
                            : formatPriceRange(service.priceMin, service.priceMax, service.currency)}
                        </span>
                        <span className="inline-flex items-center gap-1 font-normal text-muted-foreground tabular-nums">
                          <Clock className="size-3.5" />~{service.durationMinutes} خولەک
                        </span>
                      </span>
                    </Label>
                  );
                })}
              </RadioGroup>
            )}
            {errors.serviceId && <p className="text-xs font-medium text-destructive">{errors.serviceId}</p>}
          </FormSection>

          {/* 2. Problem description */}
          <FormSection
            step={2}
            done={problem.trim().length >= 10}
            title="وەسفی کێشە"
            description="هەرچەند وردتر بێت، تەکنیکار باشتر و بە ئامێری پێویستەوە ئامادە دەبێت."
          >
            {suggestions.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                  <Sparkles className="size-3.5 text-brand" /> پێشنیاری خێرا:
                </span>
                {suggestions.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setProblem((prev) => (prev.trim() ? `${prev.trim()} — ${chip}` : chip))}
                    className="rounded-full border border-border/80 bg-muted/50 px-3 py-1 text-xs font-medium text-foreground transition-colors hover:border-brand/40 hover:bg-brand/8 dark:border-white/10 dark:bg-zinc-900"
                  >
                    + {chip}
                  </button>
                ))}
              </div>
            )}

            <FormField id="problemDescription" label="کێشەکە چییە؟" error={errors.problemDescription} required>
              <Textarea
                {...fieldA11y("problemDescription", errors.problemDescription)}
                rows={4}
                maxLength={MAX_DESCRIPTION}
                placeholder="بۆ نموونە: ئاو لە ژێر سینکی چێشتخانە دەتکێت و بۆرییەکە شێدارە..."
                value={problem}
                onChange={(e) => setProblem(e.target.value)}
                className="min-h-28 resize-y rounded-2xl bg-muted/30 dark:bg-zinc-900"
              />
              <span className="text-end text-xs text-muted-foreground tabular-nums">
                {problem.length} / {MAX_DESCRIPTION}
              </span>
            </FormField>

            <ProblemImageUpload defaultValue={state.values?.problemImageUrl} />
          </FormSection>

          {/* 3. Address */}
          <FormSection
            step={3}
            done={addressId !== NEW_ADDRESS || Boolean(city && district.trim().length >= 2)}
            title="ناونیشان"
            description="تەکنیکار بۆ کوێ بێت؟"
          >
            <RadioGroup
              name="addressId"
              value={addressId}
              onValueChange={setAddressId}
              className="grid gap-2.5 sm:grid-cols-2"
              aria-label="ناونیشان"
            >
              {addresses.map((a) => (
                <Label key={a.id} htmlFor={`address-${a.id}`} className={cn(tileClass, "items-start gap-3 p-4")}>
                  <RadioGroupItem id={`address-${a.id}`} value={a.id} className="mt-0.5" />
                  <span className="grid gap-0.5">
                    <span className="flex items-center gap-2 text-sm font-bold text-foreground">
                      {a.label}
                      {a.isDefault && (
                        <span className="rounded-full bg-brand/10 px-2 py-0.5 text-[10px] font-semibold text-brand dark:bg-brand/25 dark:text-brand-100">
                          بنەڕەتی
                        </span>
                      )}
                    </span>
                    <span className="text-xs leading-relaxed font-normal text-muted-foreground">
                      {a.city}، {a.districtOrNeighborhood} — {a.addressDetails}
                    </span>
                  </span>
                </Label>
              ))}
              <Label htmlFor="address-new" className={cn(tileClass, "items-center gap-3 border-dashed p-4")}>
                <RadioGroupItem id="address-new" value={NEW_ADDRESS} />
                <Plus className="size-4 text-brand" />
                <span className="text-sm font-bold text-foreground">ناونیشانی نوێ</span>
              </Label>
            </RadioGroup>

            {addressId === NEW_ADDRESS && (
              <div className="grid gap-4 rounded-2xl border border-border/70 bg-muted/40 p-4 sm:grid-cols-2 dark:border-white/10 dark:bg-zinc-900/70">
                <FormField id="addressLabel" label="ناوی ناونیشان" hint="بۆ نموونە: ماڵ، شوێنی کار">
                  <Input id="addressLabel" name="addressLabel" defaultValue={state.values?.addressLabel} placeholder="ماڵ" className="h-11 rounded-xl bg-white dark:bg-zinc-950" />
                </FormField>
                <FormField id="city" label="شار" error={errors.city} required>
                  <Select name="city" value={city} onValueChange={setCity}>
                    <SelectTrigger id="city" aria-invalid={errors.city ? true : undefined} className="h-11! w-full rounded-xl bg-white dark:bg-zinc-950">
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
                </FormField>
                <FormField id="district" label="گەڕەک / ناوچە" error={errors.district} required>
                  <Input
                    {...fieldA11y("district", errors.district)}
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    placeholder="بۆ نموونە: عەینکاوە"
                    className="h-11 rounded-xl bg-white dark:bg-zinc-950"
                  />
                </FormField>
                <FormField id="addressDetails" label="وەسفی وردی ناونیشان" error={errors.addressDetails} required>
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-muted-foreground" />
                    <Input
                      {...fieldA11y("addressDetails", errors.addressDetails)}
                      autoComplete="street-address"
                      defaultValue={state.values?.addressDetails}
                      placeholder="کۆڵان، ژمارەی خانوو، نیشانەیەکی نزیک"
                      className="h-11 rounded-xl bg-white ps-9 dark:bg-zinc-950"
                    />
                  </div>
                </FormField>
              </div>
            )}
          </FormSection>

          {/* 4. Timing */}
          <FormSection
            step={4}
            done={urgency === "EMERGENCY" || Boolean(scheduledDate && scheduledTime)}
            title="کاتی پێویست"
            description="کەی پێویستت بە تەکنیکارە؟"
          >
            <RadioGroup
              name="urgencyLevel"
              value={urgency}
              onValueChange={(v) => setUrgency(v as UrgencyLevel)}
              className="grid gap-2.5 sm:grid-cols-2"
              aria-label="جۆری داواکاری"
            >
              {(["NORMAL", "EMERGENCY"] as const).map((key) => {
                const Icon = key === "EMERGENCY" ? Siren : CalendarClock;
                return (
                  <Label key={key} htmlFor={`urgency-${key}`} className={cn(tileClass, "items-center gap-3 p-4")}>
                    <RadioGroupItem id={`urgency-${key}`} value={key} />
                    <span
                      className={cn(
                        "grid size-10 shrink-0 place-items-center rounded-xl",
                        key === "EMERGENCY"
                          ? "bg-brand text-white"
                          : "bg-muted text-foreground dark:bg-zinc-900",
                      )}
                    >
                      <Icon className="size-5" />
                    </span>
                    <span className="grid gap-0.5">
                      <span className="text-sm font-bold text-foreground">{URGENCY_META[key].label}</span>
                      <span className="text-xs font-normal text-muted-foreground">{URGENCY_META[key].hint}</span>
                    </span>
                  </Label>
                );
              })}
            </RadioGroup>

            {urgency === "NORMAL" && (
              <div className="grid gap-4 rounded-2xl border border-border/70 bg-muted/40 p-4 dark:border-white/10 dark:bg-zinc-900/70">
                {/* Visual 7-Day App Calendar Strip */}
                <div className="grid gap-2">
                  <span className="text-xs font-bold text-foreground">ڕۆژی سەردان هەڵبژێرە</span>
                  <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
                    {Array.from({ length: 7 }, (_, offset) => {
                      const iso = offsetIsoDate(offset);
                      const d = new Date(`${iso}T12:00:00Z`);
                      const dayNum = d.getUTCDate();
                      const weekdayNames = ["یەکشەممە", "دووشەممە", "سێشەممە", "چوارشەممە", "پێنجشەممە", "هەینی", "شەممە"];
                      const label = offset === 0 ? "ئەمڕۆ" : offset === 1 ? "سبەینێ" : weekdayNames[d.getUTCDay()];
                      const active = scheduledDate === iso;
                      return (
                        <button
                          key={iso}
                          type="button"
                          onClick={() => setScheduledDate(iso)}
                          className={cn(
                            "flex min-w-[4.5rem] shrink-0 flex-col items-center gap-1 rounded-2xl border px-3 py-2.5 transition-all",
                            active
                              ? "border-brand bg-brand text-white shadow-md shadow-brand/25"
                              : "border-border/80 bg-white text-foreground hover:border-brand/40 dark:border-white/12 dark:bg-zinc-950",
                          )}
                        >
                          <span className={cn("text-[10px] font-semibold", active ? "text-white/85" : "text-muted-foreground")}>
                            {label}
                          </span>
                          <span className="text-lg font-bold tabular-nums">{dayNum}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Visual Time Slot Grid */}
                <div className="grid gap-2">
                  <span className="text-xs font-bold text-foreground">کاتی گونجاو هەڵبژێرە</span>
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {TIME_PRESETS.map((slot) => {
                      const active = scheduledTime === slot.value;
                      return (
                        <button
                          key={slot.value}
                          type="button"
                          onClick={() => setScheduledTime(slot.value)}
                          className={cn(
                            "h-10 rounded-xl border text-xs font-bold tabular-nums transition-all",
                            active
                              ? "border-brand bg-brand text-white shadow-sm shadow-brand/20"
                              : "border-border/80 bg-white text-foreground hover:border-brand/40 dark:border-white/12 dark:bg-zinc-950",
                          )}
                        >
                          {slot.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Custom date & time fallback inputs */}
                <div className="grid gap-3 border-t border-border/60 pt-3 sm:grid-cols-2 dark:border-white/10">
                  <FormField id="scheduledDate" label="بەرواری ورد" error={errors.scheduledDate} required>
                    <Input
                      {...fieldA11y("scheduledDate", errors.scheduledDate)}
                      type="date"
                      value={scheduledDate}
                      onChange={(e) => setScheduledDate(e.target.value)}
                      className="h-10 rounded-xl bg-white tabular-nums dark:bg-zinc-950"
                    />
                  </FormField>
                  <FormField id="scheduledTime" label="کاتی ورد" error={errors.scheduledTime} required>
                    <Input
                      {...fieldA11y("scheduledTime", errors.scheduledTime)}
                      type="time"
                      value={scheduledTime}
                      onChange={(e) => setScheduledTime(e.target.value)}
                      className="h-10 rounded-xl bg-white tabular-nums dark:bg-zinc-950"
                    />
                  </FormField>
                </div>
              </div>
            )}
          </FormSection>

          <div className="flex flex-col-reverse gap-3 lg:hidden">
            <Button type="submit" size="xl" disabled={pending} className="w-full rounded-2xl shadow-lg shadow-brand/25">
              {pending ? <Loader2 className="animate-spin" /> : <Send className="rtl:-scale-x-100" />}
              {pending ? "ناردن..." : "ناردنی داواکاری"}
            </Button>
          </div>
        </form>

        {/* Live Booking Summary Sidebar */}
        <aside className="sticky top-24 grid gap-4">
          <Card className="rounded-3xl border border-border/80 bg-white ring-0 dark:border-white/12 dark:bg-zinc-950">
            <CardHeader className="border-b border-border/70 pb-4 dark:border-white/10">
              <CardTitle className="flex items-center gap-2 text-base font-bold text-foreground">
                <Receipt className="size-4 text-brand dark:text-[#6b8eff]" />
                پوختەی داواکارییەکەت
              </CardTitle>
              <CardDescription className="text-xs">پێداچوونەوەی خێرا پێش ناردنی داواکاری</CardDescription>
            </CardHeader>

            <CardContent className="grid gap-3.5 pt-1 text-sm">
              <SummaryRow
                label="خزمەتگوزاری"
                value={selectedService ? selectedService.titleKu : "هەڵنەبژێردراوە"}
                muted={!selectedService}
              />
              <SummaryRow
                label="تەکنیکار"
                value={selectedTechnician ? selectedTechnician.fullName : "نزیکترین تەکنیکاری بەردەست"}
              />
              <SummaryRow
                label="ناونیشان"
                value={
                  selectedSavedAddress
                    ? `${selectedSavedAddress.city} · ${selectedSavedAddress.districtOrNeighborhood}`
                    : city
                      ? `${city}${district ? ` · ${district}` : ""}`
                      : "دیاری نەکراوە"
                }
                muted={!selectedSavedAddress && !city}
              />
              <SummaryRow
                label="کاتی سەردان"
                value={
                  urgency === "EMERGENCY"
                    ? "فریاگوزاری (لە ماوەی 1 کاتژمێر)"
                    : scheduledDate && scheduledTime
                      ? `${scheduledDate} · ${scheduledTime}`
                      : "دیاری نەکراوە"
                }
                muted={urgency === "NORMAL" && (!scheduledDate || !scheduledTime)}
                highlight={urgency === "EMERGENCY"}
              />

              <div className="rounded-2xl border border-brand/20 bg-brand/6 p-3.5 dark:border-brand/30 dark:bg-brand/15">
                <p className="text-xs text-muted-foreground">نرخی خەمڵێنراو</p>
                <p className="mt-0.5 text-lg font-bold text-foreground tabular-nums">
                  {selectedService
                    ? technicianPrices.get(selectedService.id) != null
                      ? formatPrice(technicianPrices.get(selectedService.id)!, selectedService.currency)
                      : formatPriceRange(selectedService.priceMin, selectedService.priceMax, selectedService.currency)
                    : "دوای هەڵبژاردنی کار دەردەکەوێت"}
                </p>
              </div>

              <Button
                type="submit"
                form="xerakar-booking-form"
                size="xl"
                disabled={pending}
                className="hidden w-full rounded-2xl shadow-lg shadow-brand/25 lg:inline-flex"
              >
                {pending ? <Loader2 className="animate-spin" /> : <Send className="rtl:-scale-x-100" />}
                {pending ? "ناردن..." : "ناردنی داواکاری"}
              </Button>

              <p className="text-center text-[11px] leading-relaxed text-muted-foreground">
                پارەدان تەنها دوای تەواوبوونی کارەکە دەکرێت.
              </p>
            </CardContent>
          </Card>

          <div className="grid gap-2.5 rounded-3xl border border-border/80 bg-white p-4 text-xs dark:border-white/12 dark:bg-zinc-950">
            <div className="flex items-center gap-2.5 text-muted-foreground">
              <ShieldCheck className="size-4 shrink-0 text-brand dark:text-[#6b8eff]" />
              <span>هەموو تەکنیکارەکان ناسنامە و ئەزموونیان پشکنراوە.</span>
            </div>
            <div className="flex items-center gap-2.5 text-muted-foreground">
              <BadgeCheck className="size-4 shrink-0 text-brand dark:text-[#6b8eff]" />
              <span>هەڵوەشاندنەوەی بێبەرامبەر پێش بەڕێکەوتنی تەکنیکار.</span>
            </div>
          </div>
        </aside>
      </div>

      <BookingSuccessDialog
        open={successOpen}
        requestCode={state.bookingCode}
        onOpenChange={(open) => {
          if (!open) {
            setDismissedCode(state.bookingCode);
            resetForm();
          }
        }}
      />
    </>
  );
}

function SummaryRow({
  label,
  value,
  muted,
  highlight,
}: {
  label: string;
  value: string;
  muted?: boolean;
  highlight?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <span className="shrink-0 text-xs text-muted-foreground">{label}</span>
      <span
        className={cn(
          "text-end text-xs font-semibold tabular-nums",
          highlight
            ? "text-brand dark:text-[#7da0ff]"
            : muted
              ? "font-normal text-muted-foreground/70"
              : "text-foreground",
        )}
      >
        {value}
      </span>
    </div>
  );
}

function FormSection({
  step,
  done,
  title,
  description,
  children,
}: {
  step: number;
  done?: boolean;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="gap-5 rounded-3xl border border-border/80 bg-white ring-0 dark:border-white/12 dark:bg-zinc-950">
      <CardHeader className="flex flex-row items-center gap-3">
        <span
          className={cn(
            "grid size-9 shrink-0 place-items-center rounded-full text-sm font-bold tabular-nums transition-colors",
            done ? "bg-emerald-500 text-white" : "bg-brand text-white",
          )}
        >
          {done ? <CheckCircle2 className="size-5" /> : step}
        </span>
        <div className="grid gap-0.5">
          <CardTitle className="text-base font-bold text-foreground">{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="grid gap-5">{children}</CardContent>
    </Card>
  );
}

function SelectedTechnician({ technician, onRemove }: { technician: TechnicianView; onRemove: () => void }) {
  return (
    <div className="flex items-center gap-3 rounded-3xl border border-brand/25 bg-brand/6 p-4 dark:border-brand/35 dark:bg-brand/15">
      <UserAvatar name={technician.fullName} src={technician.avatarUrl} />
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-brand dark:text-brand-100">داواکاری ڕاستەوخۆ بۆ ئەم تەکنیکارە دەنێردرێت</p>
        <p className="truncate font-bold text-foreground">{technician.fullName}</p>
        <div className="flex flex-wrap items-center gap-x-3 text-xs text-muted-foreground">
          <span>{technician.categories.map((c) => c.nameKu).join("، ")}</span>
          <Rating rating={technician.averageRating} className="text-xs" />
          <span>{technician.city}</span>
        </div>
      </div>
      <div className="flex flex-col items-end gap-1">
        <Button type="button" variant="ghost" size="icon-sm" onClick={onRemove} aria-label="لابردنی تەکنیکار">
          <X />
        </Button>
        <Link href="/technicians" className="text-xs font-semibold text-brand hover:underline dark:text-brand-100">
          گۆڕین
        </Link>
      </div>
    </div>
  );
}
