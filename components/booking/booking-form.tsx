"use client";

import Link from "next/link";
import { CalendarClock, Clock, Loader2, MapPin, Plus, Send, Siren, X } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { BookingSuccessDialog } from "@/components/booking/booking-success-dialog";
import { CategoryIcon } from "@/components/shared/category-icon";
import { FormAlert } from "@/components/shared/form-alert";
import { FormField, fieldA11y } from "@/components/shared/form-field";
import { Rating } from "@/components/shared/rating";
import { UserAvatar } from "@/components/shared/user-avatar";
import { useFormAction } from "@/hooks/use-form-action";
import { createBookingAction, type BookingState } from "@/lib/actions/bookings";
import { CITIES, URGENCY_META } from "@/lib/constants";
import { formatPrice, formatPriceRange, toKuDigits } from "@/lib/format";
import type { AddressView, CategoryView, ServiceView, TechnicianView, UrgencyLevel } from "@/lib/types";
import { cn } from "@/lib/utils";
import { bookingSchema, NEW_ADDRESS } from "@/lib/validations";

const MAX_DESCRIPTION = 1000;
const initialState: BookingState = { ok: false, message: "" };

const tileClass =
  "relative flex cursor-pointer rounded-xl border-2 bg-card transition-all hover:border-brand/40 has-data-[state=checked]:border-brand has-data-[state=checked]:bg-brand-50 has-data-[state=checked]:shadow-sm";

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

  // When booking a specific technician, only show what they offer (with their prices).
  const technicianPrices = useMemo(
    () => new Map(selectedTechnician?.services.map((s) => [s.id, s.customPrice]) ?? []),
    [selectedTechnician],
  );
  const availableServices = selectedTechnician ? services.filter((s) => technicianPrices.has(s.id)) : services;
  const availableCategories = categories.filter((c) => availableServices.some((s) => s.categorySlug === c.slug));

  const initialService = availableServices.find((s) => s.id === defaultServiceId);
  const [categorySlug, setCategorySlug] = useState(initialService?.categorySlug ?? availableCategories[0]?.slug ?? "");
  const [serviceId, setServiceId] = useState(initialService?.id ?? "");
  const [addressId, setAddressId] = useState(addresses[0]?.id ?? NEW_ADDRESS);
  const [city, setCity] = useState("");
  const [urgency, setUrgency] = useState<UrgencyLevel>("NORMAL");
  const [descriptionLength, setDescriptionLength] = useState(0);
  const [dismissedCode, setDismissedCode] = useState<string | undefined>();

  const categoryServices = availableServices.filter((s) => s.categorySlug === categorySlug);
  const successOpen = state.ok && !!state.bookingCode && state.bookingCode !== dismissedCode;

  const resetForm = () => {
    formRef.current?.reset();
    setServiceId("");
    setUrgency("NORMAL");
    setDescriptionLength(0);
  };

  return (
    <>
      <form ref={formRef} onSubmit={onSubmit} noValidate className="grid gap-6">
        {!state.ok && <FormAlert state={state} />}

        {selectedTechnician && (
          <SelectedTechnician technician={selectedTechnician} onRemove={() => setSelectedTechnician(null)} />
        )}
        <input type="hidden" name="technicianId" value={selectedTechnician?.id ?? ""} />

        {/* 1. Service */}
        <FormSection step={1} title="جۆری خزمەتگوزاری" description="پۆلێن و ئەو کارەی پێویستتە هەڵبژێرە.">
          <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="tablist" aria-label="پۆلێنەکان">
            {availableCategories.map((c) => (
              <button
                key={c.slug}
                type="button"
                role="tab"
                aria-selected={categorySlug === c.slug}
                onClick={() => {
                  setCategorySlug(c.slug);
                  setServiceId("");
                }}
                className={cn(
                  "inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                  categorySlug === c.slug
                    ? "border-navy bg-navy text-white"
                    : "border-border bg-card text-navy-700 hover:border-brand/40",
                )}
              >
                <CategoryIcon name={c.iconName} className={cn("size-4", categorySlug === c.slug ? "text-brand" : "text-brand")} />
                {c.nameKu}
              </button>
            ))}
          </div>

          {categoryServices.length === 0 ? (
            <p className="rounded-xl bg-muted/60 p-4 text-sm text-muted-foreground">
              هیچ خزمەتگوزارییەک لەم پۆلێنەدا بەردەست نییە.
            </p>
          ) : (
            <RadioGroup
              name="serviceId"
              value={serviceId}
              onValueChange={setServiceId}
              className="grid gap-2.5 sm:grid-cols-2"
              aria-label="خزمەتگوزاری"
              aria-invalid={errors.serviceId ? true : undefined}
            >
              {categoryServices.map((service) => {
                const custom = technicianPrices.get(service.id);
                return (
                  <Label key={service.id} htmlFor={`service-${service.id}`} className={cn(tileClass, "flex-col items-start gap-1.5 p-4")}>
                    <RadioGroupItem id={`service-${service.id}`} value={service.id} className="absolute top-4 end-4" />
                    <span className="pe-6 text-sm font-bold text-navy">{service.titleKu}</span>
                    {service.descriptionKu && (
                      <span className="text-xs leading-relaxed font-normal text-muted-foreground">{service.descriptionKu}</span>
                    )}
                    <span className="mt-1 flex w-full items-center justify-between gap-2 text-xs">
                      <span className="font-bold text-brand-700">
                        {custom != null
                          ? formatPrice(custom, service.currency)
                          : formatPriceRange(service.priceMin, service.priceMax, service.currency)}
                      </span>
                      <span className="inline-flex items-center gap-1 font-normal text-muted-foreground">
                        <Clock className="size-3.5" />~{toKuDigits(service.durationMinutes)} خولەک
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
        <FormSection step={2} title="وەسفی کێشە" description="هەرچەند وردتر بێت، تەکنیکار باشتر ئامادە دەبێت.">
          <FormField id="problemDescription" label="کێشەکە چییە؟" error={errors.problemDescription} required>
            <Textarea
              {...fieldA11y("problemDescription", errors.problemDescription)}
              rows={5}
              maxLength={MAX_DESCRIPTION}
              placeholder="بۆ نموونە: ئاو لە ژێر سینکی چێشتخانە دەتکێت و بۆرییەکە شێدارە..."
              defaultValue={state.values?.problemDescription}
              onChange={(e) => setDescriptionLength(e.target.value.length)}
              className="min-h-32 resize-y"
            />
            <span className="text-end text-xs text-muted-foreground">
              {toKuDigits(descriptionLength)} / {toKuDigits(MAX_DESCRIPTION)}
            </span>
          </FormField>
        </FormSection>

        {/* 3. Address */}
        <FormSection step={3} title="ناونیشان" description="تەکنیکار بۆ کوێ بێت؟">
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
                  <span className="flex items-center gap-2 text-sm font-bold text-navy">
                    {a.label}
                    {a.isDefault && (
                      <span className="rounded-full bg-navy-50 px-2 py-0.5 text-[10px] font-medium text-navy-700">بنەڕەتی</span>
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
              <span className="text-sm font-bold text-navy">ناونیشانی نوێ</span>
            </Label>
          </RadioGroup>

          {addressId === NEW_ADDRESS && (
            <div className="grid gap-5 rounded-xl bg-muted/60 p-4 sm:grid-cols-2">
              <FormField id="addressLabel" label="ناوی ناونیشان" hint="بۆ نموونە: ماڵ، شوێنی کار">
                <Input id="addressLabel" name="addressLabel" defaultValue={state.values?.addressLabel} placeholder="ماڵ" className="h-11 bg-card" />
              </FormField>
              <FormField id="city" label="شار" error={errors.city} required>
                <Select name="city" value={city} onValueChange={setCity}>
                  <SelectTrigger id="city" aria-invalid={errors.city ? true : undefined} className="h-11! w-full bg-card">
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
                  defaultValue={state.values?.district}
                  placeholder="بۆ نموونە: عەینکاوە"
                  className="h-11 bg-card"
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
                    className="h-11 bg-card ps-9"
                  />
                </div>
              </FormField>
            </div>
          )}
        </FormSection>

        {/* 4. Timing */}
        <FormSection step={4} title="کاتی پێویست" description="کەی پێویستت بە تەکنیکارە؟">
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
                <Label key={key} htmlFor={`urgency-${key}`} className={cn(tileClass, "items-center gap-3 p-3.5")}>
                  <RadioGroupItem id={`urgency-${key}`} value={key} />
                  <span
                    className={cn(
                      "grid size-9 shrink-0 place-items-center rounded-lg",
                      key === "EMERGENCY" ? "bg-brand text-white" : "bg-navy-50 text-navy",
                    )}
                  >
                    <Icon className="size-4" />
                  </span>
                  <span className="grid gap-0.5">
                    <span className="text-sm font-bold text-navy">{URGENCY_META[key].label}</span>
                    <span className="text-xs font-normal text-muted-foreground">{URGENCY_META[key].hint}</span>
                  </span>
                </Label>
              );
            })}
          </RadioGroup>

          {urgency === "NORMAL" && (
            <div className="grid gap-5 rounded-xl bg-muted/60 p-4 sm:grid-cols-2">
              <FormField id="scheduledDate" label="بەروار" error={errors.scheduledDate} required>
                <Input
                  {...fieldA11y("scheduledDate", errors.scheduledDate)}
                  type="date"
                  defaultValue={state.values?.scheduledDate}
                  className="h-11 bg-card"
                />
              </FormField>
              <FormField id="scheduledTime" label="کات" error={errors.scheduledTime} required>
                <Input
                  {...fieldA11y("scheduledTime", errors.scheduledTime)}
                  type="time"
                  defaultValue={state.values?.scheduledTime}
                  className="h-11 bg-card"
                />
              </FormField>
            </div>
          )}
        </FormSection>

        <div className="flex flex-col-reverse gap-3 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground">
            پارەدان دوای تەواوبوونی کار دەکرێت. نرخی کۆتایی لەلایەن تەکنیکارەوە دیاری دەکرێت.
          </p>
          <Button type="submit" size="xl" disabled={pending} className="sm:min-w-52">
            {pending ? <Loader2 className="animate-spin" /> : <Send className="rtl:-scale-x-100" />}
            {pending ? "ناردن..." : "ناردنی داواکاری"}
          </Button>
        </div>
      </form>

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

function FormSection({
  step,
  title,
  description,
  children,
}: {
  step: number;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="gap-5">
      <CardHeader className="flex flex-row items-center gap-3">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-navy text-sm font-bold text-white">
          {toKuDigits(step)}
        </span>
        <div className="grid gap-0.5">
          <CardTitle className="text-base font-bold text-navy">{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="grid gap-5">{children}</CardContent>
    </Card>
  );
}

function SelectedTechnician({ technician, onRemove }: { technician: TechnicianView; onRemove: () => void }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-brand-100 bg-brand-50 p-4">
      <UserAvatar name={technician.fullName} src={technician.avatarUrl} />
      <div className="min-w-0 flex-1">
        <p className="text-xs text-brand-700">داواکاری ڕاستەوخۆ بۆ ئەم تەکنیکارە دەنێردرێت</p>
        <p className="truncate font-bold text-navy">{technician.fullName}</p>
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
        <Link href="/technicians" className="text-xs font-medium text-brand-700 hover:underline">
          گۆڕین
        </Link>
      </div>
    </div>
  );
}
