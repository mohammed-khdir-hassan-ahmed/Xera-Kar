import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";

const MAX_BYTES = 20 * 1024 * 1024; // 20 MB
const IMAGE_EXT_RE = /\.(jpe?g|png|webp|avif|gif|bmp|tiff?|heic|heif|svg)$/i;

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "SUPER_ADMIN") {
    return NextResponse.json(
      { ok: false, message: "تەنها سوپەر ئەدمین دەتوانێت وێنەی پسپۆڕی و خزمەتگوزاری ئەپڵۆد بکات" },
      { status: 403 },
    );
  }

  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
  if (!privateKey) {
    return NextResponse.json({ ok: false, message: "ڕێکخستنی ImageKit تەواو نییە" }, { status: 500 });
  }

  const formData = await request.formData().catch(() => null);
  const file = formData?.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ ok: false, message: "تکایە وێنەیەک هەڵبژێرە" }, { status: 400 });
  }

  const isImage = file.type.startsWith("image/") || IMAGE_EXT_RE.test(file.name);
  if (!isImage) {
    return NextResponse.json({ ok: false, message: "تکایە تەنها فایلی وێنە هەڵبژێرە" }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ ok: false, message: "قەبارەی وێنە نابێت لە 20 مێگابایت زیاتر بێت" }, { status: 400 });
  }

  const extMatch = file.name.match(/\.([a-z0-9]+)$/i);
  const ext = extMatch ? extMatch[1].toLowerCase() : "webp";

  const uploadForm = new FormData();
  uploadForm.append("file", file);
  uploadForm.append("fileName", `category-${Date.now()}.${ext}`);
  uploadForm.append("folder", "/xerakar/categories");
  uploadForm.append("useUniqueFileName", "true");

  const authHeader = `Basic ${Buffer.from(`${privateKey}:`).toString("base64")}`;

  const ikRes = await fetch("https://upload.imagekit.io/api/v1/files/upload", {
    method: "POST",
    headers: { Authorization: authHeader },
    body: uploadForm,
  }).catch(() => null);

  if (!ikRes || !ikRes.ok) {
    return NextResponse.json({ ok: false, message: "نەتوانرا وێنەکە ئەپڵۆد بکرێت، دووبارە هەوڵ بدەرەوە" }, { status: 502 });
  }

  const payload = (await ikRes.json().catch(() => null)) as { url?: string } | null;
  if (!payload?.url) {
    return NextResponse.json({ ok: false, message: "وەڵامی نادروست لە ImageKitـەوە" }, { status: 502 });
  }

  const optimizedUrl = payload.url.includes("?")
    ? `${payload.url}&tr=w-512,h-512,cm-pad_resize,bg-FFFFFF,q-88,f-auto`
    : `${payload.url}?tr=w-512,h-512,cm-pad_resize,bg-FFFFFF,q-88,f-auto`;

  return NextResponse.json({ ok: true, url: optimizedUrl });
}
