import "server-only";

import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const WA_OTP_COOKIE = "xk_wa_otp";
export const WA_VERIFIED_COOKIE = "xk_wa_verified";
const OTP_TTL_SECONDS = 5 * 60; // 5 minutes
const VERIFIED_TTL_SECONDS = 30 * 60; // 30 minutes

function secret(): string {
  return process.env.CLERK_SECRET_KEY || process.env.DATABASE_URL || "xerakar-wa-otp-dev";
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

function encodeSigned(obj: Record<string, unknown>): string {
  const data = Buffer.from(JSON.stringify(obj)).toString("base64url");
  return `${data}.${sign(data)}`;
}

function decodeSigned<T>(token: string | undefined): T | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expected = sign(data);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    return JSON.parse(Buffer.from(data, "base64url").toString("utf8")) as T;
  } catch {
    return null;
  }
}

/** Converts an Iraqi mobile number (07XXXXXXXXX) to Meta WhatsApp E.164 digits (9647XXXXXXXXX). */
export function normalizeIraqPhone(raw: string): { local: string; e164: string } | null {
  const digits = raw.replace(/\D/g, "");
  if (/^07\d{9}$/.test(digits)) {
    return { local: digits, e164: `964${digits.slice(1)}` };
  }
  if (/^9647\d{9}$/.test(digits)) {
    return { local: `0${digits.slice(3)}`, e164: digits };
  }
  return null;
}

export function isWhatsAppConfigured(): boolean {
  return Boolean(process.env.WHATSAPP_ACCESS_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID);
}

export function generateOtpCode(): string {
  return String(randomInt(100000, 1000000));
}

export async function storePendingOtp(clerkId: string, phoneLocal: string, code: string) {
  const exp = Math.floor(Date.now() / 1000) + OTP_TTL_SECONDS;
  const token = encodeSigned({ clerkId, phone: phoneLocal, codeHash: sign(`${phoneLocal}:${code}`), exp });
  const jar = await cookies();
  jar.set(WA_OTP_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: OTP_TTL_SECONDS,
  });
}

export async function verifyPendingOtp(clerkId: string, phoneLocal: string, code: string): Promise<boolean> {
  const jar = await cookies();
  const payload = decodeSigned<{ clerkId: string; phone: string; codeHash: string; exp: number }>(
    jar.get(WA_OTP_COOKIE)?.value,
  );
  if (!payload) return false;
  if (payload.exp * 1000 < Date.now()) return false;
  if (payload.clerkId !== clerkId || payload.phone !== phoneLocal) return false;

  const expectedHash = sign(`${phoneLocal}:${code.trim()}`);
  const a = Buffer.from(payload.codeHash);
  const b = Buffer.from(expectedHash);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;

  // Mark phone verified for this Clerk user
  const verifiedToken = encodeSigned({
    clerkId,
    phone: phoneLocal,
    exp: Math.floor(Date.now() / 1000) + VERIFIED_TTL_SECONDS,
  });
  jar.set(WA_VERIFIED_COOKIE, verifiedToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: VERIFIED_TTL_SECONDS,
  });
  jar.delete(WA_OTP_COOKIE);
  return true;
}

export async function isPhoneVerifiedInCookie(clerkId: string, phoneLocal: string): Promise<boolean> {
  const jar = await cookies();
  const payload = decodeSigned<{ clerkId: string; phone: string; exp: number }>(
    jar.get(WA_VERIFIED_COOKIE)?.value,
  );
  if (!payload) return false;
  if (payload.exp * 1000 < Date.now()) return false;
  return payload.clerkId === clerkId && payload.phone === phoneLocal;
}

/**
 * Sends the 6-digit OTP via Meta WhatsApp Cloud API.
 * Uses WHATSAPP_OTP_TEMPLATE (authentication template with 1 body param) if set,
 * otherwise falls back to a standard text message.
 */
export async function sendWhatsAppOtpMessage(e164Phone: string, code: string): Promise<{ ok: boolean; error?: string }> {
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const templateName = process.env.WHATSAPP_OTP_TEMPLATE?.trim();
  const templateLang = process.env.WHATSAPP_OTP_LANG?.trim() || "en_US";

  if (!token || !phoneNumberId) {
    return { ok: false, error: "NOT_CONFIGURED" };
  }

  const body = templateName
    ? {
        messaging_product: "whatsapp",
        to: e164Phone,
        type: "template",
        template: {
          name: templateName,
          language: { code: templateLang },
          components: [
            {
              type: "body",
              parameters: [{ type: "text", text: code }],
            },
          ],
        },
      }
    : {
        messaging_product: "whatsapp",
        to: e164Phone,
        type: "text",
        text: {
          body: `کۆدی پشتڕاستکردنەوەی خێراکار: ${code}\nئەم کۆدە بۆ ماوەی 5 خولەک کار دەکات.`,
        },
      };

  const res = await fetch(`https://graph.facebook.com/v21.0/${phoneNumberId}/messages`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  }).catch(() => null);

  if (!res || !res.ok) {
    const errText = res ? await res.text().catch(() => "") : "network_error";
    return { ok: false, error: errText };
  }
  return { ok: true };
}
