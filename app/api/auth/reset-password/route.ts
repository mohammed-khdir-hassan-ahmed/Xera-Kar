import { and, desc, eq, gt, or } from "drizzle-orm";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { hashPassword, isStrongPassword } from "@/lib/auth/password";
import { createSessionForUser, hashSecretValue, safeEqualHex } from "@/lib/auth/session";
import { dashboardPathFor } from "@/lib/constants";
import { db } from "@/lib/db";
import { otpCodes, users } from "@/lib/db/schema";
import { normalizeIraqPhone, toLocalIraqPhone } from "@/lib/phone";

const MAX_ATTEMPTS = 5;
const RESET_COOKIE = "dispatch_pw_reset";
const RESET_TTL_SECONDS = 5 * 60; // 5 minutes to type the new password

function signResetPayload(phone: string, exp: number): string {
  const payload = `${phone}:${exp}`;
  const sig = hashSecretValue(`pwreset:${payload}`);
  return `${payload}:${sig}`;
}

function verifyResetCookie(raw: string | undefined): string | null {
  if (!raw) return null;
  const parts = raw.split(":");
  if (parts.length !== 3) return null;
  const [phone, expStr, sig] = parts;
  const exp = Number(expStr);
  if (!phone || !Number.isFinite(exp) || Date.now() > exp) return null;
  const expected = hashSecretValue(`pwreset:${phone}:${exp}`);
  if (!safeEqualHex(sig, expected)) return null;
  return phone;
}

/**
 * Forgot Password Steps 2 & 3:
 * - verifyOnly=true (Step 2): verifies the 1-minute WhatsApp OTP, marks it used, and sets a 5-min signed cookie.
 * - verifyOnly=false (Step 3): verifies the signed cookie, updates passwordHash, clears cookie, and signs the user in.
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    phone?: string;
    code?: string;
    newPassword?: string;
    verifyOnly?: boolean;
  } | null;

  const cookieStore = await cookies();

  // ==================== STEP 2: VERIFY OTP ONLY ====================
  if (body?.verifyOnly) {
    const phone = normalizeIraqPhone(body?.phone ?? "");
    const code = (body?.code ?? "").replace(/\D/g, "");

    if (!phone || code.length !== 6) {
      return NextResponse.json({ ok: false, message: "ژمارە مۆبایل یان کۆدە 6 ژمارەییەکە نادروستە" }, { status: 400 });
    }

    const [otp] = await db
      .select()
      .from(otpCodes)
      .where(and(eq(otpCodes.phone, phone), eq(otpCodes.isUsed, false), gt(otpCodes.expiresAt, new Date())))
      .orderBy(desc(otpCodes.createdAt))
      .limit(1);

    if (!otp) {
      return NextResponse.json({ ok: false, message: "کۆدەکە بەسەرچووە یان بوونی نییە. تکایە کۆدێکی نوێ بنێرە." }, { status: 400 });
    }

    if (otp.attempts >= MAX_ATTEMPTS) {
      await db.update(otpCodes).set({ isUsed: true }).where(eq(otpCodes.id, otp.id));
      return NextResponse.json({ ok: false, message: "ژمارەی هەوڵەکان تەواو بوو. تکایە کۆدێکی نوێ داوا بکە." }, { status: 429 });
    }

    const expectedHash = hashSecretValue(`${phone}:${code}`);
    if (!safeEqualHex(otp.codeHash, expectedHash)) {
      await db
        .update(otpCodes)
        .set({ attempts: otp.attempts + 1 })
        .where(eq(otpCodes.id, otp.id));
      return NextResponse.json({ ok: false, message: "کۆدەکە هەڵەیە، تکایە دڵنیا بەرەوە و دووبارە بینووسە." }, { status: 400 });
    }

    await db.update(otpCodes).set({ isUsed: true }).where(eq(otpCodes.id, otp.id));

    const exp = Date.now() + RESET_TTL_SECONDS * 1000;
    cookieStore.set(RESET_COOKIE, signResetPayload(phone, exp), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: RESET_TTL_SECONDS,
    });

    return NextResponse.json({
      ok: true,
      message: "کۆدەکە پشتڕاست کرایەوە! ئێستا وشەی نهێنییە نوێیەکەت بنووسە.",
    });
  }

  // ==================== STEP 3: SET NEW PASSWORD ====================
  const newPassword = body?.newPassword ?? "";
  if (!isStrongPassword(newPassword)) {
    return NextResponse.json(
      { ok: false, message: "وشەی نهێنیی نوێ دەبێت لانیکەم 8 پیت بێت و پیت و ژمارەی تێدابێت" },
      { status: 400 },
    );
  }

  const verifiedPhone = verifyResetCookie(cookieStore.get(RESET_COOKIE)?.value);
  if (!verifiedPhone) {
    return NextResponse.json(
      { ok: false, message: "ماوەی گۆڕینی وشەی نهێنی بەسەرچووە. تکایە دووبارە کۆدی واتسئەپ داوا بکە." },
      { status: 401 },
    );
  }

  const local = toLocalIraqPhone(verifiedPhone);
  const [user] = await db
    .select()
    .from(users)
    .where(or(eq(users.phone, verifiedPhone), eq(users.phone, local)))
    .limit(1);

  if (!user) {
    return NextResponse.json({ ok: false, message: "هەژمارەکە نەدۆزرایەوە" }, { status: 404 });
  }
  if (!user.isActive) {
    return NextResponse.json({ ok: false, message: "ئەم هەژمارە لەلایەن بەڕێوەبەرایەتییەوە بلۆک کراوە" }, { status: 403 });
  }

  await db
    .update(users)
    .set({
      passwordHash: hashPassword(newPassword),
      updatedAt: new Date(),
    })
    .where(eq(users.id, user.id));

  cookieStore.delete(RESET_COOKIE);

  await createSessionForUser(user.id, {
    userAgent: request.headers.get("user-agent"),
    ipAddress: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
  });

  return NextResponse.json({
    ok: true,
    redirectTo: dashboardPathFor(user.role),
    message: "وشەی نهێنیت بە سەرکەوتوویی گۆڕدرا و چوویتە ژوورەوە!",
  });
}
