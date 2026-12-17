"use client";

import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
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
import { Textarea } from "@/components/ui/textarea";
import { CATEGORY_ICON_OPTIONS, CategoryIcon } from "@/components/shared/category-icon";
import { EmptyState } from "@/components/shared/empty-state";
import {
  adminCreateCategoryAction,
  adminDeleteCategoryAction,
  adminUpdateCategoryAction,
} from "@/lib/actions/admin";
import type { AdminCategoryRow } from "@/lib/data/admin";
import { cn } from "@/lib/utils";

interface CategoriesManagerProps {
  categories: AdminCategoryRow[];
}

export function CategoriesManager({ categories }: CategoriesManagerProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AdminCategoryRow | null>(null);
  const [deleting, setDeleting] = useState<AdminCategoryRow | null>(null);
  const [pending, startTransition] = useTransition();

  const [nameKu, setNameKu] = useState("");
  const [slug, setSlug] = useState("");
  const [iconName, setIconName] = useState("Wrench");
  const [descriptionKu, setDescriptionKu] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [isActive, setIsActive] = useState(true);

  const openCreate = () => {
    setEditing(null);
    setNameKu("");
    setSlug("");
    setIconName("Zap");
    setDescriptionKu("");
    setSortOrder(String(categories.length + 1));
    setIsActive(true);
    setDialogOpen(true);
  };

  const openEdit = (cat: AdminCategoryRow) => {
    setEditing(cat);
    setNameKu(cat.nameKu);
    setSlug(cat.slug);
    setIconName(cat.iconName);
    setDescriptionKu(cat.descriptionKu ?? "");
    setSortOrder(String(cat.sortOrder));
    setIsActive(cat.isActive);
    setDialogOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const payload = {
        nameKu,
        slug: slug.trim().toLowerCase(),
        iconName,
        descriptionKu: descriptionKu || undefined,
        sortOrder: Number(sortOrder) || 0,
        isActive,
      };
      const result = editing
        ? await adminUpdateCategoryAction({ id: editing.id, ...payload })
        : await adminCreateCategoryAction(payload);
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
      const result = await adminDeleteCategoryAction(deleting.id);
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
          <h2 className="text-lg font-bold text-foreground">بەڕێوەبردنی پسپۆڕییەکان</h2>
          <p className="text-xs text-muted-foreground">
            پسپۆڕی نوێ زیاد بکە (وەک سپلیت، بۆیاخچێتی، دارتاشی...) تا یەکسەر لە وێبسایت و فۆڕمەکاندا دەربکەوێت.
          </p>
        </div>
        <Button onClick={openCreate} className="w-full rounded-full px-5 shadow-sm shadow-brand/20 sm:w-auto">
          <Plus className="size-4" />
          زیادکردنی پسپۆڕی نوێ
        </Button>
      </div>

      {categories.length === 0 ? (
        <EmptyState title="هیچ پسپۆڕییەک نییە" description="یەکەم پسپۆڕیی خزمەتگوزاری زیاد بکە." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className={cn(
                "group flex flex-col gap-3.5 rounded-3xl border border-border/80 bg-white p-5 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-lg hover:shadow-brand/6 dark:border-white/12 dark:bg-zinc-950 dark:hover:shadow-black/60",
                !cat.isActive && "opacity-65",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5">
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand/10 text-brand ring-1 ring-brand/15 transition-colors group-hover:bg-brand group-hover:text-white dark:bg-brand/20 dark:text-[#7da0ff]">
                    <CategoryIcon name={cat.iconName} className="size-5.5" />
                  </span>
                  <div>
                    <h3 className="text-base font-bold text-foreground">{cat.nameKu}</h3>
                    <p dir="ltr" className="text-start font-mono text-[11px] text-muted-foreground">
                      /{cat.slug}
                    </p>
                  </div>
                </div>
                <Badge
                  variant="outline"
                  className={
                    cat.isActive
                      ? "rounded-full border-emerald-500/30 bg-emerald-500/10 px-2.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300"
                      : "rounded-full border-border bg-muted px-2.5 text-[11px] text-muted-foreground"
                  }
                >
                  {cat.isActive ? "چالاک" : "ناچالاک"}
                </Badge>
              </div>

              {cat.descriptionKu && (
                <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">{cat.descriptionKu}</p>
              )}

              <div className="mt-auto flex items-center justify-between border-t border-border/60 pt-3.5 text-xs dark:border-white/10">
                <div className="flex flex-wrap items-center gap-1.5 tabular-nums">
                  <span className="rounded-full bg-muted/60 px-2.5 py-0.5 text-[11px] font-medium text-foreground dark:bg-zinc-900">
                    {cat.serviceCount} خزمەتگوزاری
                  </span>
                  <span className="rounded-full bg-muted/60 px-2.5 py-0.5 text-[11px] font-medium text-foreground dark:bg-zinc-900">
                    {cat.technicianCount} وەستا
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <Button
                    variant="outline"
                    size="icon-sm"
                    onClick={() => openEdit(cat)}
                    aria-label="دەستکاری"
                    className="rounded-xl"
                  >
                    <Pencil className="size-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => setDeleting(cat)}
                    aria-label="سڕینەوە"
                    className="rounded-xl text-rose-600 hover:bg-rose-500/10 hover:text-rose-700 dark:text-rose-400"
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-3xl sm:max-w-lg no-scrollbar dark:border-white/12 dark:bg-zinc-950">
          <DialogHeader>
            <DialogTitle>{editing ? `دەستکاریکردنی «${editing.nameKu}»` : "زیادکردنی پسپۆڕی نوێ"}</DialogTitle>
            <DialogDescription>
              هەر پسپۆڕییەک زیاد بکەیت ڕاستەوخۆ لە پەڕەی سەرەکی، گەڕان و فۆڕمی داواکاری دەردەکەوێت.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-1.5">
                <Label htmlFor="cat-name">ناوی پسپۆڕی (کوردی) *</Label>
                <Input
                  id="cat-name"
                  required
                  value={nameKu}
                  onChange={(e) => setNameKu(e.target.value)}
                  placeholder="بۆ نموونە: چاککردنەوەی سپلیت"
                  className="h-11 rounded-xl"
                />
              </div>
              <div className="grid gap-1.5">
                <Label htmlFor="cat-slug">کۆدی بەستەر (ئینگلیزی) *</Label>
                <Input
                  id="cat-slug"
                  required
                  dir="ltr"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                  placeholder="ac-repair"
                  className="h-11 rounded-xl font-mono text-start"
                />
              </div>
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="cat-desc">وەسفی کورت</Label>
              <Textarea
                id="cat-desc"
                value={descriptionKu}
                onChange={(e) => setDescriptionKu(e.target.value)}
                placeholder="بۆ نموونە: شۆردن، غاز تێکردن و چاککردنی هەموو جۆرە سپلیت و ساردکەرەوەیەک"
                className="min-h-20 rounded-xl"
              />
            </div>

            <div className="grid gap-2">
              <Label>ئایکۆنی پسپۆڕی</Label>
              <div className="grid grid-cols-5 gap-2 sm:grid-cols-6">
                {CATEGORY_ICON_OPTIONS.map((opt) => {
                  const selected = iconName === opt.name;
                  return (
                    <button
                      key={opt.name}
                      type="button"
                      title={opt.label}
                      onClick={() => setIconName(opt.name)}
                      className={cn(
                        "flex flex-col items-center justify-center gap-1 rounded-xl border p-2.5 text-[10px] transition-all",
                        selected
                          ? "border-brand bg-brand/10 font-bold text-brand ring-1 ring-brand dark:bg-brand/25 dark:text-brand-100"
                          : "border-border/80 bg-muted/40 text-muted-foreground hover:border-brand/40 hover:text-foreground dark:border-white/10 dark:bg-zinc-900",
                      )}
                    >
                      <CategoryIcon name={opt.name} className="size-4" />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 items-end gap-4">
              <div className="grid gap-1.5">
                <Label htmlFor="cat-sort">ڕیزبەندی (ژمارە)</Label>
                <Input
                  id="cat-sort"
                  type="number"
                  min={0}
                  max={999}
                  dir="ltr"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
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
                چالاک بێت لە وێبسایت
              </label>
            </div>

            <DialogFooter className="gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)} className="rounded-xl">
                پاشگەزبوونەوە
              </Button>
              <Button type="submit" disabled={pending} className="rounded-xl">
                {pending && <Loader2 className="animate-spin" />}
                {editing ? "پاشەکەوتکردنی گۆڕانکاری" : "زیادکردنی پسپۆڕی"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <Dialog open={Boolean(deleting)} onOpenChange={(open) => !open && setDeleting(null)}>
        <DialogContent className="rounded-3xl sm:max-w-sm dark:border-white/12 dark:bg-zinc-950">
          <DialogHeader>
            <DialogTitle>سڕینەوەی پسپۆڕی «{deleting?.nameKu}»؟</DialogTitle>
            <DialogDescription>
              ئەم کردارە ناگەڕێتەوە. ئەگەر خزمەتگوزاری لە ژێر ئەم پسپۆڕییەدا هەبێت، سەرەتا دەبێت خزمەتگوزارییەکان لابەیت یان پسپۆڕییەکە ناچالاک بکەیت.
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
