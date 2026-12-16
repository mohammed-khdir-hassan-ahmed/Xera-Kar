"use client";

import { Camera, Loader2, Trash2, Upload } from "lucide-react";
import { useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/shared/user-avatar";
import { updateMyAvatarAction } from "@/lib/actions/technician";
import { cn } from "@/lib/utils";

interface AvatarUploadProps {
  name: string;
  value: string | null;
  onChange?: (url: string | null) => void;
  /** When true, immediately persists the uploaded ImageKit URL to the signed-in user's profile. */
  autoSaveSelf?: boolean;
  /** Compact button-only mode for headers/toolbars. */
  compact?: boolean;
  className?: string;
}

const MAX_BYTES = 20 * 1024 * 1024; // 20 MB raw limit
const MAX_DIMENSION = 800;

/**
 * Compresses & resizes any browser-decodable image to lightweight WebP/JPEG
 * before uploading. Falls back to the original file for formats like HEIC
 * so ImageKit can convert & compress them server-side.
 */
async function compressImage(file: File): Promise<File> {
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

    const scale = Math.min(1, MAX_DIMENSION / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.drawImage(img, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), "image/webp", 0.82),
    );
    if (!blob || blob.size >= file.size) return file;

    const baseName = file.name.replace(/\.[^.]+$/, "") || "avatar";
    return new File([blob], `${baseName}.webp`, { type: "image/webp" });
  } catch {
    return file;
  }
}

export function AvatarUpload({
  name,
  value,
  onChange,
  autoSaveSelf = false,
  compact = false,
  className,
}: AvatarUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(value);
  const [prevValue, setPrevValue] = useState<string | null>(value);
  const [uploading, setUploading] = useState(false);
  const [saving, startSaving] = useTransition();

  if (value !== prevValue) {
    setPrevValue(value);
    setPreview(value);
  }

  const busy = uploading || saving;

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
      const compressed = await compressImage(file);
      const form = new FormData();
      form.append("file", compressed);
      const res = await fetch("/api/upload/avatar", { method: "POST", body: form });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; url?: string; message?: string } | null;

      if (!res.ok || !data?.ok || !data.url) {
        toast.error(data?.message ?? "نەتوانرا وێنەکە ئەپڵۆد بکرێت");
        return;
      }

      const uploadedUrl = data.url;
      setPreview(uploadedUrl);
      onChange?.(uploadedUrl);

      if (autoSaveSelf) {
        startSaving(async () => {
          const result = await updateMyAvatarAction(uploadedUrl);
          if (result.ok) toast.success(result.message);
          else toast.error(result.message);
        });
      } else {
        toast.success("وێنەکە کۆمپرێس و ئەپڵۆد کرا");
      }
    } catch {
      toast.error("هەڵەی پەیوەندی ڕوویدا، دووبارە هەوڵ بدەرەوە");
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = () => {
    setPreview(null);
    onChange?.(null);
    if (autoSaveSelf) {
      startSaving(async () => {
        const result = await updateMyAvatarAction(null);
        if (result.ok) toast.success(result.message);
        else toast.error(result.message);
      });
    }
  };

  if (compact) {
    return (
      <div className={cn("inline-flex items-center gap-2", className)}>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          className="h-9 rounded-full px-3.5 text-xs font-semibold"
        >
          {busy ? <Loader2 className="size-3.5 animate-spin" /> : <Camera className="size-3.5 text-brand dark:text-[#7da0ff]" />}
          {preview ? "گۆڕینی وێنەی پڕۆفایل" : "دانانی وێنەی پڕۆفایل"}
        </Button>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-4 rounded-2xl border border-border/80 bg-muted/30 p-3.5 dark:border-white/10 dark:bg-zinc-900/60",
        className,
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
      <button
        type="button"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
        className="group relative shrink-0 rounded-full focus:outline-none"
        aria-label="هەڵبژاردنی وێنە"
      >
        <UserAvatar
          name={name || "وەستا"}
          src={preview}
          className="size-16 ring-2 ring-brand/25 transition-opacity group-hover:opacity-80"
          fallbackClassName="bg-brand text-base text-white"
        />
        <span className="absolute -bottom-0.5 -end-0.5 grid size-6 place-items-center rounded-full border-2 border-white bg-brand text-white shadow-xs dark:border-zinc-950">
          {busy ? <Loader2 className="size-3 animate-spin" /> : <Camera className="size-3" />}
        </span>
      </button>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-foreground">وێنەی ڕاستەقینەی وەستا</p>
        <p className="text-xs text-muted-foreground">
          هەموو جۆرە وێنەیەک قبوڵ دەکرێت و خۆکارانە قەبارەکەی کەم دەکرێتەوە (کۆمپرێس دەکرێت).
        </p>
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
            className="h-8 rounded-xl text-xs"
          >
            {busy ? <Loader2 className="size-3.5 animate-spin" /> : <Upload className="size-3.5" />}
            {preview ? "گۆڕینی وێنە" : "هەڵبژاردنی وێنە"}
          </Button>
          {preview && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              disabled={busy}
              onClick={handleRemove}
              className="h-8 rounded-xl text-xs text-rose-600 hover:bg-rose-500/10 hover:text-rose-700 dark:text-rose-400"
            >
              <Trash2 className="size-3.5" />
              لابردن
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
