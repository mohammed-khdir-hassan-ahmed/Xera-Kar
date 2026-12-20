"use client";

import { ImagePlus, Loader2, Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import { useRef, useState, useTransition } from "react";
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

const BUILTIN_CATEGORY_IMAGES: Record<string, string> = {
  electrical: "/categories/electrical.jpg",
  plumbing: "/categories/plumbing.jpg",
  it: "/categories/it.jpg",
  repair: "/categories/repair.jpg",
  "ac-cooling": "/categories/ac-cooling.jpg",
  carpentry: "/categories/carpentry.jpg",
  painting: "/categories/painting.jpg",
  cleaning: "/categories/cleaning.jpg",
  appliances: "/categories/appliances.jpg",
};

async function compressCategoryImage(file: File): Promise<File> {
  if (file.type === "image/svg+xml" || file.type === "image/gif") return file;
  try {
    const objectUrl = URL.createObjectURL(file);
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("decode-failed"));
      el.src = objectUrl;
    });
    URL.revokeObjectURL(objectUrl);

    const maxSide = 600;
    const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(img, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob((b) => resolve(b), "image/webp", 0.88));
    if (!blob || blob.size >= file.size) return file;
    const base = file.name.replace(/\.[^.]+$/, "") || "category";
    return new File([blob], `${base}.webp`, { type: "image/webp" });
  } catch {
    return file;
  }
}

interface CategoriesManagerProps {
  categories: AdminCategoryRow[];
}

export function CategoriesManager({ categories }: CategoriesManagerProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<AdminCategoryRow | null>(null);
  const [deleting, setDeleting] = useState<AdminCategoryRow | null>(null);
  const [pending, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const [nameKu, setNameKu] = useState("");
  const [slug, setSlug] = useState("");
  const [iconName, setIconName] = useState("Wrench");
  const [imageUrl, setImageUrl] = useState("");
  const [descriptionKu, setDescriptionKu] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [isActive, setIsActive] = useState(true);

  const openCreate = () => {
    setEditing(null);
    setNameKu("");
    setSlug("");
    setIconName("Zap");
    setImageUrl("");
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
    setImageUrl(cat.imageUrl ?? BUILTIN_CATEGORY_IMAGES[cat.slug] ?? "");
    setDescriptionKu(cat.descriptionKu ?? "");
    setSortOrder(String(cat.sortOrder));
    setIsActive(cat.isActive);
    setDialogOpen(true);
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploading(true);
    try {
      const compressed = await compressCategoryImage(file);
      const form = new FormData();
      form.append("file", compressed);
      const res = await fetch("/api/upload/category", { method: "POST", body: form });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; url?: string; message?: string } | null;
      if (!res.ok || !data?.ok || !data.url) {
        toast.error(data?.message ?? "نەتوانرا وێنەکە ئەپڵۆد بکرێت");
        return;
      }
      setImageUrl(data.url);
      toast.success("وێنەی خزمەتگوزارییەکە بە سەرکەوتوویی ئەپڵۆد کرا");
    } catch {
      toast.error("هەڵەی پەیوەندی ڕوویدا");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const payload = {
        nameKu,
        slug: slug.trim().toLowerCase(),
        iconName,
        imageUrl: imageUrl.trim() || undefined,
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
          <h2 className="text-lg font-bold text-foreground">بەڕێوەبردنی پسپۆڕییەکان و وێنەکانیان</h2>
          <p className="text-xs text-muted-foreground">
            تەنها سوپەر ئەدمین دەتوانێت پسپۆڕیی نوێ زیاد بکات و وێنەی تایبەتی 3D بۆ هەر خزمەتگوزارییەک ئەپڵۆد بکات.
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
          {categories.map((cat) => {
            const previewImg = cat.imageUrl || BUILTIN_CATEGORY_IMAGES[cat.slug];
            return (
              <div
                key={cat.id}
                className={cn(
                  "group flex flex-col gap-3.5 rounded-3xl border border-border/80 bg-white p-5 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-lg hover:shadow-brand/6 dark:border-white/12 dark:bg-zinc-950 dark:hover:shadow-black/60",
                  !cat.isActive && "opacity-65",
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-2xl bg-white p-1.5 text-brand ring-1 ring-black/8 dark:ring-white/15">
                      {previewImg ? (
                        <img src={previewImg} alt={cat.nameKu} className="size-full object-contain" />
                      ) : (
                        <CategoryIcon name={cat.iconName} className="size-6" />
                      )}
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
            );
          })}
        </div>
      )}

      {/* Create / Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-3xl sm:max-w-lg no-scrollbar dark:border-white/12 dark:bg-zinc-950">
          <DialogHeader>
            <DialogTitle>{editing ? `دەستکاریکردنی «${editing.nameKu}»` : "زیادکردنی پسپۆڕی نوێ"}</DialogTitle>
            <DialogDescription>
              هەر پسپۆڕییەک زیاد بکەیت بە وێنەکەیەوە ڕاستەوخۆ لە پەڕەی سەرەکی، گەڕان و فۆڕمی داواکاری دەردەکەوێت.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="grid gap-4">
            {/* Category 3D Image Upload */}
            <div className="grid gap-2">
              <Label>وێنەی پسپۆڕی (لە پەڕەی سەرەکی دەردەکەوێت)</Label>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={handleUploadImage}
                className="hidden"
              />
              <div className="flex items-center gap-3.5 rounded-2xl border border-dashed border-border/90 bg-muted/30 p-3 dark:border-white/15 dark:bg-zinc-900/50">
                <div className="relative grid size-20 shrink-0 place-items-center overflow-hidden rounded-2xl bg-white p-2 shadow-2xs ring-1 ring-black/8">
                  {imageUrl ? (
                    <>
                      <img src={imageUrl} alt="پێشبینین" className="size-full object-contain" />
                      <button
                        type="button"
                        onClick={() => setImageUrl("")}
                        aria-label="لابردنی وێنە"
                        className="absolute top-1 end-1 grid size-5 place-items-center rounded-full bg-black/70 text-white hover:bg-rose-600"
                      >
                        <X className="size-3" />
                      </button>
                    </>
                  ) : (
                    <CategoryIcon name={iconName} className="size-8 text-brand" />
                  )}
                </div>

                <div className="grid flex-1 gap-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={uploading}
                      onClick={() => fileRef.current?.click()}
                      className="rounded-xl text-xs"
                    >
                      {uploading ? <Loader2 className="size-3.5 animate-spin" /> : <Upload className="size-3.5" />}
                      {imageUrl ? "گۆڕینی وێنە" : "ئەپڵۆدکردنی وێنە"}
                    </Button>
                  </div>
                  <p className="text-[11px] leading-relaxed text-muted-foreground">
                    وێنەیەکی PNG یان JPG بە باگراوندی سپی یان ڕوون هەڵبژێرە (خۆکارانە کۆمپرێس دەکرێت بۆ ImageKit).
                  </p>
                </div>
              </div>
            </div>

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
              <Label className="flex items-center gap-1.5">
                <ImagePlus className="size-3.5 text-brand" />
                ئایکۆنی بچووکی لیست و باجەکان
              </Label>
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
              <Button type="submit" disabled={pending || uploading} className="rounded-xl">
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
