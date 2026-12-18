import { and, eq, gt, or, sql } from "drizzle-orm";
import { NextResponse } from "next/server";
import { verifyPassword } from "@/lib/auth/password";
import { generateOtpCode, hashSecretValue } from "@/lib/auth/session";
import { db } from "@/lib/db";
import { otpCodes, users } from "@/lib/db/schema";
import { normalizeIraqPhone, toLocalIraqPhone } from "@/lib/phone";
import { sendTelegramOTP } from "@/lib/telegram";

const MAX_REQUESTS_WINDOW = 5;
const WINDOW_MS = 10 * 60 * 1000;
const OTP_EXPIRY_MS = 60 * 1000; // 1 minute

/**
 * Step 1 of WhatsApp 2FA Login:
 * Verifies phone + password, then sends a 1-minute 6-digit OTP to that user's WhatsApp.
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    phone?: string;
    password?: string;
  } | null;
  const phone = normalizeIraqPhone(body?.phone ?? "");
  const password = body?.password ?? "";

  if (!phone) {
    return NextResponse.json({ ok: false, message: "تکایە ژمارە مۆبایلێکی دروست بنووسە" }, { status: 400 });
  }
  if (!password) {
    return NextResponse.json({ ok: false, message: "تکایە وشەی نهێنی بنووسە" }, { status: 400 });
  }

  const local = toLocalIraqPhone(phone);
  const [user] = await db
    .select({
      id: users.id,
      fullName: users.fullName,
      passwordHash: users.passwordHash,
      isActive: users.isActive,
    })
    .from(users)
    .where(or(eq(users.phone, phone), eq(users.phone, local)))
    .limit(1);

  if (!user) {
    return NextResponse.json({ ok: false, message: "هیچ هەژمارێک بەم ژمارە مۆبایلە نەدۆزرایەوە" }, { status: 401 });
  }
  if (!user.isActive) {
    return NextResponse.json({ ok: false, message: "ئەم هەژمارە بلۆک کراوە" }, { status: 403 });
  }
  if (!verifyPassword(password, user.passwordHash)) {
    return NextResponse.json({ ok: false, message: "وشەی نهێنی هەڵەیە" }, { status: 401 });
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
    message: "وشەی نهێنی دروست بوو! کۆدی 6 ژمارەیی بۆ تێلەگرامەکەت نێردرا (بۆ ماوەی 1 خولەک کار دەکات).",
  });
}
