import { and, desc, eq, gt, or } from "drizzle-orm";
import { NextResponse } from "next/server";
import {
  createSessionForUser,
  hashSecretValue,
  isSuperAdminPhone,
  safeEqualHex,
  setPendingRegistrationCookie,
} from "@/lib/auth/session";
import { dashboardPathFor } from "@/lib/constants";
import { db } from "@/lib/db";
import { otpCodes, users } from "@/lib/db/schema";
import { normalizeIraqPhone, toLocalIraqPhone } from "@/lib/phone";

const MAX_ATTEMPTS = 5;

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { phone?: string; code?: string } | null;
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

  // Mark OTP as used
  await db.update(otpCodes).set({ isUsed: true }).where(eq(otpCodes.id, otp.id));

  // Check if user already exists (match either 9647... or local 07...)
  const local = toLocalIraqPhone(phone);
  let [user] = await db
    .select()
    .from(users)
    .where(or(eq(users.phone, phone), eq(users.phone, local)))
    .limit(1);

  if (user) {
    if (!user.isActive) {
      return NextResponse.json({ ok: false, message: "ئەم هەژمارە لەلایەن بەڕێوەبەرایەتییەوە بلۆک کراوە" }, { status: 403 });
    }

    if (user.role !== "SUPER_ADMIN" && isSuperAdminPhone(phone)) {
      const [promoted] = await db
        .update(users)
        .set({ role: "SUPER_ADMIN", phone })
        .where(eq(users.id, user.id))
        .returning();
      if (promoted) user = promoted;
    }

    await createSessionForUser(user.id, {
      userAgent: request.headers.get("user-agent"),
      ipAddress: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
    });

    return NextResponse.json({
      ok: true,
      needsProfile: false,
      redirectTo: dashboardPathFor(user.role),
      message: `بەخێربێیتەوە، ${user.fullName}!`,
    });
  }

  // New user: set signed pending-registration cookie and prompt Step 3
  await setPendingRegistrationCookie(phone);
  return NextResponse.json({
    ok: true,
    needsProfile: true,
    message: "کۆدەکە پشتڕاست کرایەوە! ئێستا ناو و ڕۆڵەکەت هەڵبژێرە.",
  });
}
