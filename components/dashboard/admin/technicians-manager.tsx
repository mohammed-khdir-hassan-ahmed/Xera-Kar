"use client";

import { BadgeCheck, Loader2, Pencil, Plus, Search, Star } from "lucide-react";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { VerifyTechnicianButton } from "@/components/dashboard/verify-technician-button";
import { AvatarUpload } from "@/components/shared/avatar-upload";
import { EmptyState } from "@/components/shared/empty-state";
import { AvailabilityBadge } from "@/components/shared/status-badge";
import { UserAvatar } from "@/components/shared/user-avatar";
import { adminCreateTechnicianAction, adminUpdateTechnicianAction } from "@/lib/actions/admin";
import { CITIES } from "@/lib/constants";
import type { AdminCategoryRow, AdminServiceRow, AdminTechnicianRow } from "@/lib/data/admin";
import { formatDate, formatPrice, formatRating } from "@/lib/format";
import { cn } from "@/lib/utils";

interface TechniciansManagerProps {
  technicians: AdminTechnicianRow[];
  categories: AdminCategoryRow[];
  services: AdminServiceRow[];
}

export function TechniciansManager({ technicians, categories, services }: TechniciansManagerProps) {
  const [filter, setFilter] = useState<"all" | "pending" | "verified">("all");
  const [query, setQuery] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AdminTechnicianRow | null>(null);
  const [pending, startTransition] = useTransition();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState<string>(CITIES[0]);
  const [areasText, setAreasText] = useState("");
  const [years, setYears] = useState("3");
  const [visitFee, setVisitFee] = useState("15000");
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [isVerified, setIsVerified] = useState(true);
  const [isAvailable, setIsAvailable] = useState(true);

  const pendingCount = technicians.filter((t) => !t.isVerified).length;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return technicians.filter((t) => {
      if (filter === "pending" && t.isVerified) return false;
      if (filter === "verified" && !t.isVerified) return false;
      if (!q) return true;
      return (
        t.fullName.toLowerCase().includes(q) ||
        t.phone.includes(q) ||
        t.email.toLowerCase().includes(q) ||
        t.city.toLowerCase().includes(q) ||
        t.categoryNames.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [technicians, filter, query]);

  const openCreate = () => {
    setEditing(null);
    setFullName("");
    setEmail("");
    setPhone("");
    setCity(CITIES[0]);
    setAreasText("");
    setYears("3");
    setVisitFee("15000");
    setBio("");
    setAvatarUrl(null);
    setSelectedServices(services.slice(0, 2).map((s) => s.id));
    setIsVerified(true);
    setIsAvailable(true);
    setDialogOpen(true);
  };

  const openEdit = (t: AdminTechnicianRow) => {
    setEditing(t);
    setFullName(t.fullName);
    setEmail(t.email);
    setPhone(t.phone);
    setCity(t.city);
    setAreasText(t.serviceArea.join("، "));
    setYears(String(t.yearsOfExperience));
    setVisitFee(String(t.baseVisitFee));
    setBio(t.bio ?? "");
    setAvatarUrl(t.avatarUrl);
    setSelectedServices(t.serviceIds);
    setIsVerified(t.isVerified);
    setIsAvailable(t.isAvailable);
    setDialogOpen(true);
  };

  const toggleService = (id: string) => {
    setSelectedServices((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleCategoryServices = (catId: string) => {
    const catSvcIds = services.filter((s) => s.categoryId === catId && s.isActive).map((s) => s.id);
    const allSelected = catSvcIds.every((id) => selectedServices.includes(id));
    if (allSelected) {
      setSelectedServices((prev) => prev.filter((id) => !catSvcIds.includes(id)));
    } else {
      setSelectedServices((prev) => Array.from(new Set([...prev, ...catSvcIds])));
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const serviceArea = areasText
      .split(/[,،]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    startTransition(async () => {
      const result = editing
        ? await adminUpdateTechnicianAction({
            technicianId: editing.id,
            fullName,
            phone,
            city,
            serviceArea,
            yearsOfExperience: Number(years) || 0,
            baseVisitFee: Number(visitFee) || 0,
            bio: bio || undefined,
            avatarUrl: avatarUrl ?? "",
            serviceIds: selectedServices,
            isVerified,
            isAvailable,
          })
        : await adminCreateTechnicianAction({
            fullName,
            email,
            phone,
            city,
            serviceArea,
            yearsOfExperience: Number(years) || 0,
            baseVisitFee: Number(visitFee) || 0,
            bio: bio || undefined,
            avatarUrl: avatarUrl ?? "",
            serviceIds: selectedServices,
            isVerified,
            isAvailable,
          });

      if (result.ok) {
        toast.success(result.message);
        setDialogOpen(false);
      } else {
        toast.error(result.message);
      }
    });
  };

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-foreground">وەستا و تەکنیکارەکان</h2>
          <p className="text-xs text-muted-foreground">
            ڕاستەوخۆ وەستای کارەبا، بۆریچی و ئایتی زیاد بکە، یان ئەوانەی خۆیان تۆمار کردووە پشتڕاست بکەرەوە.
          </p>
        </div>
        <Button onClick={openCreate} disabled={services.length === 0} className="rounded-full px-5 shadow-sm shadow-brand/20">
          <Plus className="size-4" />
          زیادکردنی وەستای نوێ
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { key: "all" as const, label: `هەموو (${technicians.length})` },
            { key: "pending" as const, label: `چاوەڕێی پشتڕاستکردنەوە (${pendingCount})` },
            { key: "verified" as const, label: `پشتڕاستکراو (${technicians.length - pendingCount})` },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-semibold tabular-nums transition-colors",
                filter === tab.key
                  ? "border-brand bg-brand text-white"
                  : "border-border/80 bg-white text-muted-foreground hover:text-foreground dark:border-white/12 dark:bg-zinc-950",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="گەڕان بە ناو، مۆبایل، شار..."
            className="h-10 rounded-2xl bg-white ps-9 dark:bg-zinc-950"
          />
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState title="هیچ وەستایەک نەدۆزرایەوە" description="وەستایەکی نوێ زیاد بکە یان فلتەرەکە بگۆڕە." />
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-border/80 bg-white no-scrollbar dark:border-white/12 dark:bg-zinc-950">
          <table className="w-full min-w-[820px] text-sm">
            <thead>
              <tr className="border-b border-border/70 text-start text-xs text-muted-foreground dark:border-white/10">
                <th className="px-5 py-3 text-start font-medium">ناو و پسپۆڕی</th>
                <th className="px-4 py-3 text-start font-medium">پەیوەندی</th>
                <th className="px-4 py-3 text-start font-medium">شار و نرخ</th>
                <th className="px-4 py-3 text-start font-medium">دۆخ</th>
                <th className="px-4 py-3 text-start font-medium">هەڵسەنگاندن</th>
                <th className="px-4 py-3 text-start font-medium">تۆماربوون</th>
                <th className="px-5 py-3 text-end font-medium">بەڕێوەبردن</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60 dark:divide-white/8">
              {visible.map((t) => (
                <tr key={t.id} className={t.isVerified ? "" : "bg-brand/5 dark:bg-brand/15"}>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <UserAvatar
                        name={t.fullName}
                        src={t.avatarUrl}
                        className="size-10 shrink-0 ring-1 ring-border/70 dark:ring-white/10"
                        fallbackClassName="bg-brand text-xs text-white"
                      />
                      <div className="min-w-0">
                        <p className="inline-flex items-center gap-1.5 font-bold text-foreground">
                          <span className="truncate">{t.fullName}</span>
                          {t.isVerified && <BadgeCheck className="size-4 shrink-0 fill-sky-500 text-white dark:text-zinc-950" />}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                          {t.categoryNames.length > 0 ? t.categoryNames.join("، ") : "هیچ خزمەتگوزارییەک دیاری نەکراوە"}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-muted-foreground tabular-nums">
                    <div dir="ltr" className="text-end font-medium text-foreground">
                      {t.phone}
                    </div>
                    <div dir="ltr" className="text-end text-xs">
                      {t.email}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="font-medium text-foreground">{t.city}</p>
                    <p className="text-xs text-muted-foreground tabular-nums">{formatPrice(t.baseVisitFee, t.currency)}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <AvailabilityBadge isAvailable={t.isAvailable} />
                  </td>
                  <td className="px-4 py-3.5 tabular-nums">
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <Star className="size-3.5 fill-amber-400 text-amber-400" />
                      {formatRating(t.averageRating)}
                    </span>
                    <span className="ms-1 text-xs text-muted-foreground">({t.completedJobsCount} کار)</span>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-muted-foreground tabular-nums">{formatDate(t.createdAt)}</td>
                  <td className="px-5 py-3.5 text-end">
                    <div className="inline-flex items-center gap-1.5">
                      <Button variant="outline" size="icon-sm" onClick={() => openEdit(t)} aria-label="دەستکاری">
                        <Pencil className="size-3.5" />
                      </Button>
                      <VerifyTechnicianButton technicianId={t.id} isVerified={t.isVerified} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create / Edit Technician Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-3xl sm:max-w-2xl no-scrollbar dark:border-white/12 dark:bg-zinc-950">
          <DialogHeader>
            <DialogTitle>{editing ? `دەستکاریکردنی «${editing.fullName}»` : "زیادکردنی وەستا / تەکنیکاری نوێ"}</DialogTitle>
            <DialogDescription>
              {editing
                ? "زانیاری، ناوچەکان، نرخی پشکنین و خزمەتگوزارییەکانی ئەم وەستایە نوێ بکەرەوە."
                : "کاتێک وەستاکە دواتر بە هەمان ئیمەیڵ بچێتە ژوورەوە (بە Google یان کۆدی OTP)، خۆکارانە دەبەسترێتەوە بەم هەژمارەوە و دەچێتە داشبۆردی تەکنیکار."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="grid gap-4">
            <AvatarUpload name={fullName || editing?.fullName || "وەستا"} value={avatarUrl} onChange={setAvatarUrl} />

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <Label htmlFor="tech-name">ناوی تەواو *</Label>
                <Input
                  id="tech-name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="بۆ نموونە: وەستا هێمن قادر"
                  className="h-11 rounded-xl"
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="tech-phone">ژمارە مۆبایل *</Label>
                <Input
                  id="tech-phone"
                  required
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="07501234567"
                  className="h-11 rounded-xl text-start tabular-nums"
                />
              </div>
            </div>

            {!editing && (
              <div className="grid gap-1.5">
                <Label htmlFor="tech-email">ئیمەیڵی وەستا (بۆ چوونەژوورەوە و وەرگرتنی داواکاری) *</Label>
                <Input
                  id="tech-email"
                  type="email"
                  required
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="hemn.electric@gmail.com"
                  className="h-11 rounded-xl text-start"
                />
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="grid gap-1.5">
                <Label htmlFor="tech-city">شار *</Label>
                <Select value={city} onValueChange={setCity}>
                  <SelectTrigger id="tech-city" className="h-11! w-full rounded-xl">
                    <SelectValue />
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
                <Label htmlFor="tech-exp">ساڵانی ئەزموون</Label>
                <Input
                  id="tech-exp"
                  type="number"
                  min={0}
                  max={70}
                  dir="ltr"
                  value={years}
                  onChange={(e) => setYears(e.target.value)}
                  className="h-11 rounded-xl tabular-nums"
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="tech-fee">نرخی پشکنین (د.ع)</Label>
                <Input
                  id="tech-fee"
                  type="number"
                  min={0}
                  step={500}
                  dir="ltr"
                  value={visitFee}
                  onChange={(e) => setVisitFee(e.target.value)}
                  className="h-11 rounded-xl tabular-nums"
                />
              </div>
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="tech-areas">گەڕەک و ناوچەکانی کارکردن (بە کۆما جیایان بکەرەوە)</Label>
              <Input
                id="tech-areas"
                value={areasText}
                onChange={(e) => setAreasText(e.target.value)}
                placeholder="عەینکاوە، شۆڕش، بەختیاری، ئیسکان"
                className="h-11 rounded-xl"
              />
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="tech-bio">کورتەی ئەزموون و کارەکان</Label>
              <Textarea
                id="tech-bio"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="بۆ نموونە: زیاتر لە 6 ساڵ ئەزموون لە چاککردنەوەی بۆردی کارەبا و هێڵی ماڵان..."
                className="min-h-20 rounded-xl"
              />
            </div>

            {/* Grouped service multi-select */}
            <div className="grid gap-2.5">
              <div className="flex items-center justify-between">
                <Label>خزمەتگوزارییەکانی ئەم وەستایە * ({selectedServices.length} هەڵبژێردراوە)</Label>
              </div>
              <div className="grid gap-3 rounded-2xl border border-border/80 bg-muted/30 p-3.5 dark:border-white/10 dark:bg-zinc-900/60">
                {categories.map((cat) => {
                  const catServices = services.filter((s) => s.categoryId === cat.id && s.isActive);
                  if (catServices.length === 0) return null;
                  const allIn = catServices.every((s) => selectedServices.includes(s.id));
                  return (
                    <div key={cat.id} className="grid gap-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-foreground">{cat.nameKu}</span>
                        <button
                          type="button"
                          onClick={() => toggleCategoryServices(cat.id)}
                          className="text-[11px] font-semibold text-brand hover:underline dark:text-[#7da0ff]"
                        >
                          {allIn ? "لابردنی هەموو" : "هەڵبژاردنی هەموو"}
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {catServices.map((svc) => {
                          const checked = selectedServices.includes(svc.id);
                          return (
                            <button
                              key={svc.id}
                              type="button"
                              onClick={() => toggleService(svc.id)}
                              className={cn(
                                "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                                checked
                                  ? "border-brand bg-brand text-white"
                                  : "border-border/80 bg-white text-muted-foreground hover:border-brand/40 hover:text-foreground dark:border-white/12 dark:bg-zinc-950",
                              )}
                            >
                              {svc.titleKu}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex h-11 cursor-pointer items-center gap-2.5 rounded-xl border border-border/80 px-3.5 text-sm font-medium dark:border-white/12">
                <input
                  type="checkbox"
                  checked={isVerified}
                  onChange={(e) => setIsVerified(e.target.checked)}
                  className="size-4 accent-brand"
                />
                پشتڕاستکراوە (لە وێبسایت دەردەکەوێت)
              </label>
              <label className="flex h-11 cursor-pointer items-center gap-2.5 rounded-xl border border-border/80 px-3.5 text-sm font-medium dark:border-white/12">
                <input
                  type="checkbox"
                  checked={isAvailable}
                  disabled={!isVerified}
                  onChange={(e) => setIsAvailable(e.target.checked)}
                  className="size-4 accent-brand"
                />
                ئێستا بەردەستە بۆ کار
              </label>
            </div>

            <DialogFooter className="gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)} className="rounded-xl">
                پاشگەزبوونەوە
              </Button>
              <Button type="submit" disabled={pending || selectedServices.length === 0} className="rounded-xl">
                {pending && <Loader2 className="animate-spin" />}
                {editing ? "پاشەکەوتکردنی گۆڕانکاری" : "زیادکردنی وەستا"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
