import { and, eq, gt, or, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { generateOtpCode, hashSecretValue } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { otpCodes, users } from "@/lib/db/schema";
import { normalizeIraqPhone, toLocalIraqPhone } from "@/lib/phone";
import { sendTelegramOTP } from "@/lib/telegram";

const MAX_REQUESTS_WINDOW = 5;
const WINDOW_MS = 10 * 60 * 1000;
const OTP_EXPIRY_MS = 60 * 1000; // 1 minute

/**
 * Step 1 of Forgot Password:
 * Verifies the phone belongs to an active user, then sends a 1-minute 6-digit OTP to WhatsApp.
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { phone?: string } | null;
  const phone = normalizeIraqPhone(body?.phone ?? "");

  if (!phone) {
    return NextResponse.json({ ok: false, message: "تکایە ژمارە مۆبایلێکی دروست بنووسە" }, { status: 400 });
  }

  const local = toLocalIraqPhone(phone);
  const [user] = await db
    .select({ id: users.id, isActive: users.isActive })
    .from(users)
    .where(or(eq(users.phone, phone), eq(users.phone, local)))
    .limit(1);

  if (!user) {
    return NextResponse.json({ ok: false, message: "هیچ هەژمارێک بەم ژمارە مۆبایلە تۆمار نەکراوە" }, { status: 404 });
  }
  if (!user.isActive) {
    return NextResponse.json({ ok: false, message: "ئەم هەژمارە لەلایەن بەڕێوەبەرایەتییەوە بلۆک کراوە" }, { status: 403 });
  }

  // Rate limit OTP sends
  const windowStart = new Date(Date.now() - WINDOW_MS);
  const [{ recentCount }] = await db
    .select({ recentCount: sql<number>`count(*)`.mapWith(Number) })
    .from(otpCodes)
    .where(and(eq(otpCodes.phone, phone), gt(otpCodes.createdAt, windowStart)));

  if (recentCount >= MAX_REQUESTS_WINDOW) {
    return NextResponse.json({ ok: false, message: "داواکاریی زۆرت ناردووە. تکایە دوای کەمێک هەوڵ بدەرەوە." }, { status: 429 });
  }

  // Invalidate previous unused OTPs
  await db
    .update(otpCodes)
    .set({ isUsed: true })
    .where(and(eq(otpCodes.phone, phone), eq(otpCodes.isUsed, false)));

  const code = generateOtpCode();
  await db.insert(otpCodes).values({
    phone,
    codeHash: hashSecretValue(`${phone}:${code}`),
    expiresAt: new Date(Date.now() + OTP_EXPIRY_MS),
    attempts: 0,
    isUsed: false,
  });

  const sent = await sendTelegramOTP(phone, code);
  if (!sent.ok) {
    return NextResponse.json(
      {
        ok: false,
        needsTelegramStart: sent.needsTelegramStart,
        telegramBotUrl: sent.telegramBotUrl,
        message: sent.error ?? "نەتوانرا کۆد بنێردرێت بۆ تێلەگرام",
      },
      { status: sent.needsTelegramStart ? 428 : 502 },
    );
  }

  return NextResponse.json({
    ok: true,
    phone,
    channel: "telegram",
    message: "کۆدی گۆڕینی وشەی نهێنی بۆ تێلەگرامەکەت نێردرا (بۆ ماوەی 1 خولەک کار دەکات).",
  });
}
