import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import {
  generateOtpCode,
  isWhatsAppConfigured,
  normalizeIraqPhone,
  sendWhatsAppOtpMessage,
  storePendingOtp,
} from "@/lib/auth/whatsapp-otp";

export async function POST(request: Request) {
  const { userId: clerkId } = await auth();
  if (!clerkId) {
    return NextResponse.json({ ok: false, message: "تکایە سەرەتا بچۆ ژوورەوە" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as { phone?: string } | null;
  const normalized = normalizeIraqPhone(body?.phone ?? "");
  if (!normalized) {
    return NextResponse.json(
      { ok: false, message: "ژمارە مۆبایل دەبێت 11 ژمارە بێت و بە 07 دەست پێبکات (بۆ نموونە: 07501234567)" },
      { status: 400 },
    );
  }

  const code = generateOtpCode();
  await storePendingOtp(clerkId, normalized.local, code);

  if (!isWhatsAppConfigured()) {
    if (process.env.NODE_ENV !== "production") {
      console.log(`[WhatsApp OTP DEV] ${normalized.local} -> ${code}`);
      return NextResponse.json({
        ok: true,
        devCode: code,
        message: `دۆخی تاقیکردنەوە: کۆدەکە (${code})ـە. بۆ ناردنی ڕاستەقینە کلیلەکانی Meta WhatsApp لە .env دابنێ.`,
      });
    }
    return NextResponse.json(
      { ok: false, message: "خزمەتگوزاریی WhatsApp OTP هێشتا لە سێرڤەر ڕێکنەخراوە" },
      { status: 503 },
    );
  }

  const sent = await sendWhatsAppOtpMessage(normalized.e164, code);
  if (!sent.ok) {
    return NextResponse.json(
      { ok: false, message: "نەتوانرا کۆدەکە بنێردرێت بۆ واتسئەپ. دڵنیا بە ژمارەکە واتسئەپی لەسەرە." },
      { status: 502 },
    );
  }

  return NextResponse.json({
    ok: true,
    message: `کۆدی 6 ژمارەیی نێردرا بۆ واتسئەپی ${normalized.local}`,
  });
}
