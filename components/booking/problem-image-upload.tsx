"use client";

import { Camera, ImagePlus, Loader2, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

const MAX_BYTES = 20 * 1024 * 1024;

async function compressProblemImage(file: File): Promise<File> {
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

    const maxSide = 1280;
    const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(img, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob((b) => resolve(b), "image/webp", 0.84));
    if (!blob || blob.size >= file.size) return file;
    const base = file.name.replace(/\.[^.]+$/, "") || "problem";
    return new File([blob], `${base}.webp`, { type: "image/webp" });
  } catch {
    return file;
  }
}

interface ProblemImageUploadProps {
  name?: string;
  defaultValue?: string;
}

export function ProblemImageUpload({ name = "problemImageUrl", defaultValue = "" }: ProblemImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [imageUrl, setImageUrl] = useState(defaultValue);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (file.size > MAX_BYTES) {
      toast.error("قەبارەی وێنە نابێت لە 20 مێگابایت زیاتر بێت");
      return;
    }

    setUploading(true);
    try {
      const compressed = await compressProblemImage(file);
      const form = new FormData();
      form.append("file", compressed);
      const res = await fetch("/api/upload/booking-image", { method: "POST", body: form });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; url?: string; message?: string } | null;

      if (!res.ok || !data?.ok || !data.url) {
        toast.error(data?.message ?? "نەتوانرا وێنەکە ئەپڵۆد بکرێت");
        return;
      }

      setImageUrl(data.url);
      toast.success("وێنەی کێشەکە بە سەرکەوتوویی دانرا");
    } catch {
      toast.error("هەڵەی پەیوەندی ڕوویدا");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="grid gap-2">
      <input type="hidden" name={name} value={imageUrl} />
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
          <Camera className="size-4 text-brand dark:text-[#7da0ff]" />
          وێنەی کێشەکە (ئارەزوومەندانە)
        </span>
        <span className="text-[11px] text-muted-foreground">یارمەتیی وەستا دەدات نرخی وردتر دابنێت</span>
      </div>

      {imageUrl ? (
        <div className="relative overflow-hidden rounded-2xl border border-border/80 bg-muted/30 dark:border-white/12 dark:bg-zinc-900">
          <img src={imageUrl} alt="وێنەی کێشەکە" className="max-h-64 w-full object-cover" />
          <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
            <Button
              type="button"
              size="sm"
              variant="secondary"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="h-8 rounded-full bg-white/95 px-3 text-xs font-bold text-navy shadow-md hover:bg-white"
            >
              {uploading ? <Loader2 className="size-3.5 animate-spin" /> : <ImagePlus className="size-3.5" />}
              گۆڕینی وێنە
            </Button>
            <Button
              type="button"
              size="sm"
              variant="destructive"
              disabled={uploading}
              onClick={() => setImageUrl("")}
              className="h-8 rounded-full px-3 text-xs font-bold shadow-md"
            >
              <Trash2 className="size-3.5" />
              لابردن
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="flex min-h-28 w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border/90 bg-muted/25 px-4 py-5 text-center transition-colors hover:border-brand/50 hover:bg-brand/5 disabled:opacity-60 dark:border-white/15 dark:bg-zinc-900/50"
        >
          <span className="grid size-11 place-items-center rounded-2xl bg-brand/10 text-brand dark:bg-brand/20 dark:text-[#7da0ff]">
            {uploading ? <Loader2 className="size-5 animate-spin" /> : <ImagePlus className="size-5" />}
          </span>
          <div>
            <p className="text-xs font-bold text-foreground sm:text-sm">
              {uploading ? "ئەپڵۆدکردنی وێنە..." : "وێنەی کێشەکە دابنێ (کلیک بکە)"}
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              خۆکارانە قەبارەکەی کەم دەکرێتەوە (کۆمپرێس دەکرێت)
            </p>
          </div>
        </button>
      )}
    </div>
  );
}
