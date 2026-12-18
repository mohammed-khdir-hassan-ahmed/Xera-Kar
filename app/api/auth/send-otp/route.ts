import { and, eq, gt, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { generateOtpCode, hashSecretValue } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { otpCodes } from "@/lib/db/schema";
import { normalizeIraqPhone } from "@/lib/phone";
import { sendTelegramOTP } from "@/lib/telegram";

const MAX_REQUESTS_WINDOW = 5;
const WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const OTP_EXPIRY_MS = 60 * 1000; // 1 minute

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { phone?: string } | null;
  const phone = normalizeIraqPhone(body?.phone ?? "");
  if (!phone) {
    return NextResponse.json(
      { ok: false, message: "ژمارە مۆبایل نادروستە. تکایە ژمارەی عێراقی بنووسە (بۆ نموونە: 07719776307)" },
      { status: 400 },
    );
  }

  // Rate limiting: max 3 OTP requests per 10 minutes per phone number
  const windowStart = new Date(Date.now() - WINDOW_MS);
  const [{ recentCount }] = await db
    .select({ recentCount: sql<number>`count(*)`.mapWith(Number) })
    .from(otpCodes)
    .where(and(eq(otpCodes.phone, phone), gt(otpCodes.createdAt, windowStart)));

  if (recentCount >= MAX_REQUESTS_WINDOW) {
    return NextResponse.json(
      { ok: false, message: "داواکاریی زۆرت ناردووە. تکایە دوای 10 خولەک دووبارە هەوڵ بدەرەوە." },
      { status: 429 },
    );
  }

  // Invalidate any previous unused OTPs for this phone
  await db
    .update(otpCodes)
    .set({ isUsed: true })
    .where(and(eq(otpCodes.phone, phone), eq(otpCodes.isUsed, false)));

  const code = generateOtpCode();
  const codeHash = hashSecretValue(`${phone}:${code}`);
  const expiresAt = new Date(Date.now() + OTP_EXPIRY_MS);

  await db.insert(otpCodes).values({
    phone,
    codeHash,
    expiresAt,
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
        message: sent.error ?? "نەتوانرا کۆدەکە بنێردرێت بۆ تێلەگرام",
      },
      { status: sent.needsTelegramStart ? 428 : 502 },
    );
  }

  return NextResponse.json({
    ok: true,
    phone,
    channel: "telegram",
    message: "کۆدی چوونەژوورەوەی خێراکار نێردرا بۆ تێلەگرامەکەت. بۆ ماوەی 1 خولەک کار دەکات.",
  });
}
