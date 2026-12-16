"use client";

import { Clock, Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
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
import { EmptyState } from "@/components/shared/empty-state";
import {
  adminCreateServiceAction,
  adminDeleteServiceAction,
  adminUpdateServiceAction,
} from "@/lib/actions/admin";
import type { AdminCategoryRow, AdminServiceRow } from "@/lib/data/admin";
import { formatPriceRange } from "@/lib/format";
import type { Currency } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ServicesManagerProps {
  services: AdminServiceRow[];
  categories: AdminCategoryRow[];
}

export function ServicesManager({ services, categories }: ServicesManagerProps) {
  const [filterCat, setFilterCat] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AdminServiceRow | null>(null);
  const [deleting, setDeleting] = useState<AdminServiceRow | null>(null);
  const [pending, startTransition] = useTransition();

  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [titleKu, setTitleKu] = useState("");
  const [descriptionKu, setDescriptionKu] = useState("");
  const [priceMin, setPriceMin] = useState("15000");
  const [priceMax, setPriceMax] = useState("35000");
  const [currency, setCurrency] = useState<Currency>("IQD");
  const [duration, setDuration] = useState("60");
  const [isActive, setIsActive] = useState(true);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return services.filter((s) => {
      if (filterCat !== "all" && s.categoryId !== filterCat) return false;
      if (!q) return true;
      return (
        s.titleKu.toLowerCase().includes(q) ||
        s.categoryName.toLowerCase().includes(q) ||
        (s.descriptionKu?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [services, filterCat, query]);

  const openCreate = () => {
    setEditing(null);
    setCategoryId(filterCat !== "all" ? filterCat : (categories[0]?.id ?? ""));
    setTitleKu("");
    setDescriptionKu("");
    setPriceMin("15000");
    setPriceMax("35000");
    setCurrency("IQD");
    setDuration("60");
    setIsActive(true);
    setDialogOpen(true);
  };

  const openEdit = (svc: AdminServiceRow) => {
    setEditing(svc);
    setCategoryId(svc.categoryId);
    setTitleKu(svc.titleKu);
    setDescriptionKu(svc.descriptionKu ?? "");
    setPriceMin(String(svc.estimatedPriceMin));
    setPriceMax(String(svc.estimatedPriceMax));
    setCurrency(svc.currency);
    setDuration(String(svc.estimatedDurationMinutes));
    setIsActive(svc.isActive);
    setDialogOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const payload = {
        categoryId,
        titleKu,
        descriptionKu: descriptionKu || undefined,
        estimatedPriceMin: Number(priceMin) || 0,
        estimatedPriceMax: Number(priceMax) || 0,
        currency,
        estimatedDurationMinutes: Number(duration) || 60,
        isActive,
      };
      const result = editing
        ? await adminUpdateServiceAction({ id: editing.id, ...payload })
        : await adminCreateServiceAction(payload);
      if (result.ok) {
        toast.success(result.message);
        setDialogOpen(false);
      } else {
        toast.error(result.message);
      }
    });
  };

  const handleDelete = () => {
    if (!deleting) return;
    startTransition(async () => {
      const result = await adminDeleteServiceAction(deleting.id);
      if (result.ok) {
        toast.success(result.message);
        setDeleting(null);
      } else {
        toast.error(result.message);
      }
    });
  };

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-foreground">خزمەتگوزارییەکان و لیستی نرخ</h2>
          <p className="text-xs text-muted-foreground">
            کار و خزمەتگوزارییە دیاریکراوەکان و مەودای نرخەکانیان لە ژێر هەر پسپۆڕییەکدا دابنێ.
          </p>
        </div>
        <Button onClick={openCreate} disabled={categories.length === 0} className="rounded-full px-5 shadow-sm shadow-brand/20">
          <Plus className="size-4" />
          زیادکردنی خزمەتگوزاری
        </Button>
      </div>

      {/* Category pills + search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setFilterCat("all")}
            className={cn(
              "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
              filterCat === "all"
                ? "border-brand bg-brand text-white"
                : "border-border/80 bg-white text-muted-foreground hover:text-foreground dark:border-white/12 dark:bg-zinc-950",
            )}
          >
            هەموو ({services.length})
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setFilterCat(c.id)}
              className={cn(
                "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                filterCat === c.id
                  ? "border-brand bg-brand text-white"
                  : "border-border/80 bg-white text-muted-foreground hover:text-foreground dark:border-white/12 dark:bg-zinc-950",
              )}
            >
              {c.nameKu} ({c.serviceCount})
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute inset-y-0 start-3 my-auto size-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="گەڕان لە خزمەتگوزاری..."
            className="h-10 rounded-2xl bg-white ps-9 dark:bg-zinc-950"
          />
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState title="هیچ خزمەتگوزارییەک نەدۆزرایەوە" description="خزمەتگوزارییەکی نوێ زیاد بکە یان فلتەرەکە بگۆڕە." />
      ) : (
        <div className="overflow-x-auto rounded-3xl border border-border/80 bg-white no-scrollbar dark:border-white/12 dark:bg-zinc-950">
          <table className="w-full min-w-[680px] text-sm">
            <thead>
              <tr className="border-b border-border/70 text-start text-xs text-muted-foreground dark:border-white/10">
                <th className="px-5 py-3 text-start font-medium">خزمەتگوزاری</th>
                <th className="px-4 py-3 text-start font-medium">پسپۆڕی</th>
                <th className="px-4 py-3 text-start font-medium">مەودای نرخ</th>
                <th className="px-4 py-3 text-start font-medium">ماوە</th>
                <th className="px-4 py-3 text-start font-medium">دۆخ</th>
                <th className="px-5 py-3 text-end font-medium">کردار</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60 dark:divide-white/8">
              {visible.map((svc) => (
                <tr key={svc.id} className={cn(!svc.isActive && "opacity-60")}>
                  <td className="px-5 py-3.5">
                    <p className="font-bold text-foreground">{svc.titleKu}</p>
                    {svc.descriptionKu && (
                      <p className="line-clamp-1 max-w-xs text-xs text-muted-foreground">{svc.descriptionKu}</p>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="rounded-full bg-brand/10 px-2.5 py-0.5 text-xs font-semibold text-brand dark:bg-brand/20 dark:text-brand-100">
                      {svc.categoryName}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-bold text-foreground tabular-nums">
                    {formatPriceRange(svc.estimatedPriceMin, svc.estimatedPriceMax, svc.currency)}
                  </td>
                  <td className="px-4 py-3.5 text-muted-foreground tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="size-3.5" />
                      {svc.estimatedDurationMinutes} خولەک
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge
                      variant="outline"
                      className={
                        svc.isActive
                          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                          : "border-border bg-muted text-muted-foreground"
                      }
                    >
                      {svc.isActive ? "چالاک" : "ناچالاک"}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 text-end">
                    <div className="inline-flex items-center gap-1">
                      <Button variant="ghost" size="icon-sm" onClick={() => openEdit(svc)} aria-label="دەستکاری">
                        <Pencil className="size-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => setDeleting(svc)}
                        aria-label="سڕینەوە"
                        className="text-rose-600 hover:bg-rose-500/10 hover:text-rose-700"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create / Edit Service Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-3xl sm:max-w-lg no-scrollbar dark:border-white/12 dark:bg-zinc-950">
          <DialogHeader>
            <DialogTitle>{editing ? `دەستکاریکردنی «${editing.titleKu}»` : "زیادکردنی خزمەتگوزاریی نوێ"}</DialogTitle>
            <DialogDescription>ناو، مەودای نرخ و ماوەی خەمڵێنراو بە ژمارەی ئینگلیزی بنووسە.</DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="grid gap-4">
            <div className="grid gap-1.5">
              <Label htmlFor="svc-cat">پسپۆڕی *</Label>
              <Select value={categoryId} onValueChange={setCategoryId}>
                <SelectTrigger id="svc-cat" className="h-11! w-full rounded-xl">
                  <SelectValue placeholder="پسپۆڕییەک هەڵبژێرە" />
                </SelectTrigger>
                <SelectContent position="popper">
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.nameKu}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="svc-title">ناوی خزمەتگوزاری (کوردی) *</Label>
              <Input
                id="svc-title"
                required
                value={titleKu}
                onChange={(e) => setTitleKu(e.target.value)}
                placeholder="بۆ نموونە: تێکردنی غازی سپلیت و پشکنین"
                className="h-11 rounded-xl"
              />
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="svc-desc">وەسفی کار</Label>
              <Textarea
                id="svc-desc"
                value={descriptionKu}
                onChange={(e) => setDescriptionKu(e.target.value)}
                placeholder="وردەکاریی کارەکە بۆ کڕیار..."
                className="min-h-20 rounded-xl"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="grid gap-1.5">
                <Label htmlFor="svc-min">کەمترین نرخ *</Label>
                <Input
                  id="svc-min"
                  type="number"
                  min={0}
                  step={500}
                  dir="ltr"
                  required
                  value={priceMin}
                  onChange={(e) => setPriceMin(e.target.value)}
                  className="h-11 rounded-xl tabular-nums"
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="svc-max">بەرزترین نرخ *</Label>
                <Input
                  id="svc-max"
                  type="number"
                  min={0}
                  step={500}
                  dir="ltr"
                  required
                  value={priceMax}
                  onChange={(e) => setPriceMax(e.target.value)}
                  className="h-11 rounded-xl tabular-nums"
                />
              </div>
              <div className="col-span-2 grid gap-1.5 sm:col-span-1">
                <Label htmlFor="svc-curr">دراو</Label>
                <Select value={currency} onValueChange={(v) => setCurrency(v as Currency)}>
                  <SelectTrigger id="svc-curr" className="h-11! w-full rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent position="popper">
                    <SelectItem value="IQD">دینار (د.ع)</SelectItem>
                    <SelectItem value="USD">دۆلار ($)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 items-end gap-4">
              <div className="grid gap-1.5">
                <Label htmlFor="svc-dur">ماوەی کار (خولەک) *</Label>
                <Input
                  id="svc-dur"
                  type="number"
                  min={5}
                  max={1440}
                  dir="ltr"
                  required
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="h-11 rounded-xl tabular-nums"
                />
              </div>
              <label className="flex h-11 cursor-pointer items-center gap-2.5 rounded-xl border border-border/80 px-3.5 text-sm font-medium dark:border-white/12">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="size-4 accent-brand"
                />
                چالاک بێت
              </label>
            </div>

            <DialogFooter className="gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)} className="rounded-xl">
                پاشگەزبوونەوە
              </Button>
              <Button type="submit" disabled={pending} className="rounded-xl">
                {pending && <Loader2 className="animate-spin" />}
                {editing ? "پاشەکەوتکردن" : "زیادکردن"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <Dialog open={Boolean(deleting)} onOpenChange={(open) => !open && setDeleting(null)}>
        <DialogContent className="rounded-3xl sm:max-w-sm dark:border-white/12 dark:bg-zinc-950">
          <DialogHeader>
            <DialogTitle>سڕینەوەی «{deleting?.titleKu}»؟</DialogTitle>
            <DialogDescription>
              ئەگەر داواکاری پێشووی کڕیاران لەسەر ئەم خزمەتگوزارییە تۆمار کرابێت، دەتوانیت تەنها ناچالاکی بکەیت.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeleting(null)} className="rounded-xl">
              پاشگەزبوونەوە
            </Button>
            <Button variant="destructive" disabled={pending} onClick={handleDelete} className="rounded-xl">
              {pending && <Loader2 className="animate-spin" />}
              بەڵێ، بیسڕەوە
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
