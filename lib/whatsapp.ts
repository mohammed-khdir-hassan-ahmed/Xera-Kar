import "server-only";

import { normalizeIraqPhone, phoneToGreenApiChatId } from "@/lib/phone";

export interface SendWhatsAppResult {
  ok: boolean;
  devMode?: boolean;
  error?: string;
}

/**
 * Sends a 6-digit Kurdish OTP message to the user's own WhatsApp via Green API.
 * Never exposes GREEN_API_TOKEN_INSTANCE to the client.
 */
export async function sendWhatsAppOTP(phone: string, code: string): Promise<SendWhatsAppResult> {
  const normalized = normalizeIraqPhone(phone);
  if (!normalized) {
    return { ok: false, error: "ژمارە مۆبایلەکە نادروستە" };
  }

  const baseUrl = (process.env.GREEN_API_URL ?? "").replace(/\/+$/, "");
  const idInstance = (process.env.GREEN_API_ID_INSTANCE ?? "").trim();
  const tokenInstance = (process.env.GREEN_API_TOKEN_INSTANCE ?? "").trim();
  const message = `کۆدی چوونەژوورەوەی سیستەمی خێراکار: ${code}\nئەم کۆدە بۆ ماوەی 1 خولەک کار دەکات.`;

  if (!baseUrl || !idInstance || !tokenInstance || tokenInstance.startsWith("REPLACE_WITH")) {
    if (process.env.NODE_ENV !== "production") {
      console.log(`\n[WhatsApp OTP DEV] To: ${normalized} | Code: ${code}\n`);
      return { ok: true, devMode: true };
    }
    return { ok: false, error: "ڕێکخستنی Green API لە سێرڤەر تەواو نییە" };
  }

  const url = `${baseUrl}/waInstance${idInstance}/sendMessage/${tokenInstance}`;
  const chatId = phoneToGreenApiChatId(normalized);

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chatId, message }),
      cache: "no-store",
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error("[Green API Error]", res.status, detail);
      return {
        ok: false,
        error: "نەتوانرا کۆدەکە بنێردرێت بۆ واتسئەپ. تکایە دڵنیا بە ژمارەکە واتسئەپی لەسەرە.",
      };
    }

    return { ok: true };
  } catch (err) {
    console.error("[Green API Network Error]", err);
    return { ok: false, error: "هەڵەی پەیوەندی بە سێرڤەری واتسئەپەوە ڕوویدا" };
  }
}
