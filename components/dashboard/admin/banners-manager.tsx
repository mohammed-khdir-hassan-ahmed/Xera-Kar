"use client";

import { ExternalLink, ImagePlus, Loader2, Megaphone, Pencil, Plus, Trash2, Upload } from "lucide-react";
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
import { ConfirmDeleteDialog } from "@/components/shared/confirm-delete-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import {
  adminCreateBannerAction,
  adminDeleteBannerAction,
  adminUpdateBannerAction,
} from "@/lib/actions/admin";
import type { PromoBannerView } from "@/lib/data/banners";
import { cn } from "@/lib/utils";

interface BannersManagerProps {
  banners: PromoBannerView[];
}

async function compressBannerImage(file: File): Promise<File> {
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

    const maxWidth = 1400;
    const scale = Math.min(1, maxWidth / img.width);
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(img, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob((b) => resolve(b), "image/webp", 0.85));
    if (!blob || blob.size >= file.size) return file;
    const base = file.name.replace(/\.[^.]+$/, "") || "banner";
    return new File([blob], `${base}.webp`, { type: "image/webp" });
  } catch {
    return file;
  }
}

export function BannersManager({ banners }: BannersManagerProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<PromoBannerView | null>(null);
  const [deleting, setDeleting] = useState<PromoBannerView | null>(null);
  const [pending, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const [titleKu, setTitleKu] = useState("");
  const [subtitleKu, setSubtitleKu] = useState("");
  const [badgeKu, setBadgeKu] = useState("ڕیکلامی تایبەت");
  const [ctaLabelKu, setCtaLabelKu] = useState("زانیاری زیاتر");
  const [linkUrl, setLinkUrl] = useState("/book");
  const [imageUrl, setImageUrl] = useState("");
  const [sortOrder, setSortOrder] = useState("1");
  const [isActive, setIsActive] = useState(true);

  const openCreate = () => {
    setEditing(null);
    setTitleKu("");
    setSubtitleKu("");
    setBadgeKu("ڕیکلامی تایبەت");
    setCtaLabelKu("داواکردنی ئێستا");
    setLinkUrl("/book");
    setImageUrl("");
    setSortOrder(String(banners.length + 1));
    setIsActive(true);
    setDialogOpen(true);
  };

  const openEdit = (b: PromoBannerView) => {
    setEditing(b);
    setTitleKu(b.titleKu);
    setSubtitleKu(b.subtitleKu ?? "");
    setBadgeKu(b.badgeKu ?? "");
    setCtaLabelKu(b.ctaLabelKu ?? "");
    setLinkUrl(b.linkUrl ?? "");
    setImageUrl(b.imageUrl);
    setSortOrder(String(b.sortOrder));
    setIsActive(b.isActive);
    setDialogOpen(true);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploading(true);
    try {
      const compressed = await compressBannerImage(file);
      const form = new FormData();
      form.append("file", compressed);
      const res = await fetch("/api/upload/banner", { method: "POST", body: form });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; url?: string; message?: string } | null;
      if (!res.ok || !data?.ok || !data.url) {
        toast.error(data?.message ?? "نەتوانرا وێنەکە ئەپڵۆد بکرێت");
        return;
      }
      setImageUrl(data.url);
      toast.success("وێنەی ڕیکلامەکە بە کوالێتی بەرز ئەپڵۆد کرا");
    } catch {
      toast.error("هەڵەی پەیوەندی ڕوویدا");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageUrl.trim()) {
      toast.error("تکایە وێنەیەک بۆ ڕیکلامەکە ئەپڵۆد بکە");
      return;
    }

    startTransition(async () => {
      const payload = {
        titleKu,
        subtitleKu: subtitleKu || undefined,
        badgeKu: badgeKu || undefined,
        ctaLabelKu: ctaLabelKu || undefined,
        linkUrl: linkUrl || undefined,
        imageUrl,
        sortOrder: Number(sortOrder) || 0,
        isActive,
      };
      const result = editing
        ? await adminUpdateBannerAction({ id: editing.id, ...payload })
        : await adminCreateBannerAction(payload);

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
      const result = await adminDeleteBannerAction(deleting.id);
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
          <h2 className="text-lg font-bold text-foreground">ڕیکلام و بانەرەکانی پەڕەی سەرەکی</h2>
          <p className="text-xs text-muted-foreground">
            وێنەی ڕیکلام، ئۆفەر و داشکاندنەکان زیاد بکە تا بە شێوەی کارۆزێڵ لە سەرەوەی پەڕەی سەرەکی دەربکەون.
          </p>
        </div>
        <Button onClick={openCreate} className="w-full rounded-full px-5 shadow-sm shadow-brand/20 sm:w-auto">
          <Plus className="size-4" />
          زیادکردنی ڕیکلامی نوێ
        </Button>
      </div>

      {banners.length === 0 ? (
        <EmptyState
          title="هیچ ڕیکلام یان بانەرێک نییە"
          description="یەکەم وێنەی ڕیکلامەکەت زیاد بکە تا کارۆزێڵەکە لە سەرەوەی پەڕەی سەرەکی دەربکەوێت."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {banners.map((b) => (
            <div
              key={b.id}
              className={cn(
                "group flex flex-col overflow-hidden rounded-3xl border border-border/80 bg-white shadow-2xs transition-all hover:border-brand/40 hover:shadow-lg hover:shadow-brand/6 dark:border-white/12 dark:bg-zinc-950",
                !b.isActive && "opacity-65",
              )}
            >
              <div className="relative aspect-[16/8] w-full overflow-hidden bg-muted dark:bg-zinc-900">
                <img src={b.imageUrl} alt={b.titleKu} className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
                <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                  {b.badgeKu ? (
                    <span className="rounded-full bg-brand px-2.5 py-0.5 text-[10px] font-bold text-white shadow-xs">
                      {b.badgeKu}
                    </span>
                  ) : (
                    <span />
                  )}
                  <Badge
                    variant="outline"
                    className={
                      b.isActive
                        ? "rounded-full border-emerald-400/40 bg-emerald-500/90 text-[10px] font-bold text-white"
                        : "rounded-full border-white/20 bg-black/70 text-[10px] text-white/80"
                    }
                  >
                    {b.isActive ? "چالاک" : "ناچالاک"}
                  </Badge>
                </div>
                <div className="absolute inset-x-3 bottom-3 text-white">
                  <p className="line-clamp-1 text-sm font-bold">{b.titleKu}</p>
                  {b.subtitleKu && <p className="mt-0.5 line-clamp-1 text-[11px] text-white/80">{b.subtitleKu}</p>}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 px-4 py-3 text-xs">
                <div className="flex min-w-0 items-center gap-2 text-muted-foreground tabular-nums">
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold text-foreground dark:bg-zinc-900">
                    #{b.sortOrder}
                  </span>
                  {b.linkUrl && (
                    <span dir="ltr" className="inline-flex items-center gap-1 truncate text-[11px]">
                      <ExternalLink className="size-3 shrink-0" />
                      <span className="truncate">{b.linkUrl}</span>
                    </span>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <Button variant="outline" size="icon-sm" onClick={() => openEdit(b)} aria-label="دەستکاری" className="rounded-xl">
                    <Pencil className="size-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => setDeleting(b)}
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

      {/* Create / Edit Banner Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[94dvh] overflow-y-auto rounded-3xl p-5 sm:max-w-2xl lg:max-w-4xl lg:p-6 no-scrollbar dark:border-white/12 dark:bg-zinc-950">
          <DialogHeader className="gap-1">
            <DialogTitle className="flex items-center gap-2 text-lg">
              <Megaphone className="size-5 text-brand dark:text-[#7da0ff]" />
              {editing ? "دەستکاریکردنی ڕیکلام" : "زیادکردنی ڕیکلام و بانەری نوێ"}
            </DialogTitle>
            <DialogDescription className="text-xs">
              وێنەی ڕیکلامەکە ئەپڵۆد بکە (ڕاستەوخۆ کۆمپرێس دەکرێت بۆ ImageKit) و ناونیشان و بەستەرەکەی بنووسە.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="grid gap-4">
            <div className="grid items-start gap-5 lg:grid-cols-[1.05fr_1fr]">
              {/* Image upload + live carousel preview */}
              <div className="grid gap-3">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={handleUpload}
                  className="hidden"
                />
                <div className="relative aspect-[16/8.5] w-full overflow-hidden rounded-3xl border border-dashed border-border bg-muted/40 dark:border-white/15 dark:bg-zinc-900">
                  {imageUrl ? (
                    <>
                      <img src={imageUrl} alt="پێشبینینی ڕیکلام" className="size-full object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-l from-black/75 via-black/35 to-transparent" />
                      <div className="absolute inset-y-0 start-0 flex max-w-[75%] flex-col justify-center gap-1.5 p-5 text-white">
                        {badgeKu && (
                          <span className="w-fit rounded-full bg-brand px-2.5 py-0.5 text-[10px] font-bold text-white">
                            {badgeKu}
                          </span>
                        )}
                        <p className="line-clamp-2 text-base font-bold leading-snug">
                          {titleKu || "ناونیشانی ڕیکلامەکەت لێرە دەردەکەوێت"}
                        </p>
                        {subtitleKu && <p className="line-clamp-2 text-xs text-white/80">{subtitleKu}</p>}
                        {ctaLabelKu && (
                          <span className="mt-1 w-fit rounded-full bg-white px-3 py-1 text-[11px] font-bold text-navy">
                            {ctaLabelKu}
                          </span>
                        )}
                      </div>
                    </>
                  ) : (
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={() => fileRef.current?.click()}
                      className="flex size-full flex-col items-center justify-center gap-2 p-6 text-center text-muted-foreground transition-colors hover:text-foreground"
                    >
                      <span className="grid size-12 place-items-center rounded-2xl bg-brand/10 text-brand dark:bg-brand/20 dark:text-[#7da0ff]">
                        {uploading ? <Loader2 className="size-6 animate-spin" /> : <ImagePlus className="size-6" />}
                      </span>
                      <p className="text-sm font-bold text-foreground">وێنەی ڕیکلام هەڵبژێرە</p>
                      <p className="text-xs">هەموو جۆرە وێنەیەک قبوڵ دەکرێت (باشترین قەبارە: 16:8)</p>
                    </button>
                  )}
                </div>

                <Button
                  type="button"
                  variant="outline"
                  disabled={uploading}
                  onClick={() => fileRef.current?.click()}
                  className="h-10 rounded-xl"
                >
                  {uploading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
                  {imageUrl ? "گۆڕینی وێنەی ڕیکلام" : "ئەپڵۆدکردنی وێنەی ڕیکلام"}
                </Button>
              </div>

              {/* Fields */}
              <div className="grid gap-3">
                <div className="grid gap-1">
                  <Label htmlFor="banner-title" className="text-xs">ناونیشانی ڕیکلام *</Label>
                  <Input
                    id="banner-title"
                    required
                    value={titleKu}
                    onChange={(e) => setTitleKu(e.target.value)}
                    placeholder="بۆ نموونە: داشکاندنی 30% بۆ چاککردنەوەی سپلیت"
                    className="h-10 rounded-xl"
                  />
                </div>

                <div className="grid gap-1">
                  <Label htmlFor="banner-sub" className="text-xs">وەسفی کورت</Label>
                  <Textarea
                    id="banner-sub"
                    rows={2}
                    value={subtitleKu}
                    onChange={(e) => setSubtitleKu(e.target.value)}
                    placeholder="وردەکاریی کورتی ڕیکلام یان ئۆفەرەکە..."
                    className="min-h-16 resize-none rounded-xl"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="grid gap-1">
                    <Label htmlFor="banner-badge" className="text-xs">نیشانەی سەرەوە (Badge)</Label>
                    <Input
                      id="banner-badge"
                      value={badgeKu}
                      onChange={(e) => setBadgeKu(e.target.value)}
                      placeholder="ڕیکلامی تایبەت / داشکاندن 25%"
                      className="h-10 rounded-xl"
                    />
                  </div>
                  <div className="grid gap-1">
                    <Label htmlFor="banner-cta" className="text-xs">دەقی دوگمە</Label>
                    <Input
                      id="banner-cta"
                      value={ctaLabelKu}
                      onChange={(e) => setCtaLabelKu(e.target.value)}
                      placeholder="داواکردنی ئێستا / پەیوەندی"
                      className="h-10 rounded-xl"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-[1fr_100px]">
                  <div className="grid gap-1">
                    <Label htmlFor="banner-link" className="text-xs">بەستەر (لینک یان مۆبایل)</Label>
                    <Input
                      id="banner-link"
                      dir="ltr"
                      value={linkUrl}
                      onChange={(e) => setLinkUrl(e.target.value)}
                      placeholder="/book یان https://... یان tel:077..."
                      className="h-10 rounded-xl text-start"
                    />
                  </div>
                  <div className="grid gap-1">
                    <Label htmlFor="banner-order" className="text-xs">ڕیزبەندی</Label>
                    <Input
                      id="banner-order"
                      type="number"
                      min={0}
                      dir="ltr"
                      value={sortOrder}
                      onChange={(e) => setSortOrder(e.target.value)}
                      className="h-10 rounded-xl tabular-nums"
                    />
                  </div>
                </div>

                <label className="flex h-10 cursor-pointer items-center gap-2.5 rounded-xl border border-border/80 bg-muted/20 px-3.5 text-xs font-semibold dark:border-white/12 dark:bg-zinc-900/40">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="size-4 accent-brand"
                  />
                  چالاکە (لە کارۆزێڵی پەڕەی سەرەکی دەردەکەوێت)
                </label>
              </div>
            </div>

            <DialogFooter className="gap-2 border-t border-border/70 pt-3 dark:border-white/10">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)} className="rounded-full px-5">
                پاشگەزبوونەوە
              </Button>
              <Button type="submit" disabled={pending || uploading || !imageUrl} className="rounded-full px-6">
                {pending && <Loader2 className="animate-spin" />}
                {editing ? "پاشەکەوتکردنی گۆڕانکاری" : "زیادکردنی ڕیکلام"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDeleteDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`سڕینەوەی ڕیکلامی «${deleting?.titleKu ?? ""}»`}
        description="ئایا دڵنیایت دەتەوێت ئەم ڕیکلامە لە کارۆزێڵی پەڕەی سەرەکی بسڕیتەوە؟"
        pending={pending}
        onConfirm={handleDelete}
      />
    </div>
  );
}
