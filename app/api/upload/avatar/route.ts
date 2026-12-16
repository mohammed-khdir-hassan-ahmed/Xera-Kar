import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ ok: false, message: "تکایە سەرەتا بچۆ ژوورەوە" }, { status: 401 });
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
  if (!ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json({ ok: false, message: "تەنها فۆرماتی JPG، PNG، یان WebP قبوڵ دەکرێت" }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ ok: false, message: "قەبارەی وێنە نابێت لە 5 مێگابایت زیاتر بێت" }, { status: 400 });
  }

  const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : file.type === "image/avif" ? "avif" : "jpg";
  const uploadForm = new FormData();
  uploadForm.append("file", file);
  uploadForm.append("fileName", `avatar-${user.id}-${Date.now()}.${ext}`);
  uploadForm.append("folder", "/xerakar/avatars");
  uploadForm.append("useUniqueFileName", "true");

  const authHeader = `Basic ${Buffer.from(`${privateKey}:`).toString("base64")}`;

  const ikRes = await fetch("https://upload.imagekit.io/api/v1/files/upload", {
    method: "POST",
    headers: { Authorization: authHeader },
    body: uploadForm,
  }).catch(() => null);

  if (!ikRes || !ikRes.ok) {
    return NextResponse.json({ ok: false, message: "نەتوانرا وێنەکە ئەپڵۆد بکرێت، تکایە دووبارە هەوڵ بدەرەوە" }, { status: 502 });
  }

  const payload = (await ikRes.json().catch(() => null)) as { url?: string } | null;
  if (!payload?.url) {
    return NextResponse.json({ ok: false, message: "وەڵامی نادروست لە ImageKitـەوە" }, { status: 502 });
  }

  return NextResponse.json({ ok: true, url: payload.url });
}
