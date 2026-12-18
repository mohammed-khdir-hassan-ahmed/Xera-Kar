import "server-only";

import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { telegramLinks } from "@/lib/db/schema";
import { normalizeIraqPhone } from "@/lib/phone";

export interface SendTelegramResult {
  ok: boolean;
  needsTelegramStart?: boolean;
  telegramBotUrl?: string;
  error?: string;
}

interface TelegramUpdate {
  update_id: number;
  message?: {
    text?: string;
    chat?: { id: number; username?: string };
    contact?: { phone_number?: string; user_id?: number };
  };
}

function getBotConfig() {
  const token = (process.env.TELEGRAM_BOT_TOKEN ?? "").trim();
  const username = (process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME ?? "xerakar_otp_bot").trim().replace(/^@/, "");
  return { token, username };
}

export function getTelegramStartUrl(phone: string): string {
  const { username } = getBotConfig();
  const normalized = normalizeIraqPhone(phone) ?? phone.replace(/\D/g, "");
  return `https://t.me/${username}?start=${normalized}`;
}

/**
 * Fetches recent updates from Telegram Bot API (no webhook needed — works on localhost & production!)
 * and persists any `/start <phone>` or shared-contact links into `telegram_links`.
 */
async function syncTelegramLinks(token: string): Promise<void> {
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/getUpdates?limit=100`, {
      cache: "no-store",
    });
    if (!res.ok) return;
    const data = (await res.json().catch(() => null)) as { ok?: boolean; result?: TelegramUpdate[] } | null;
    if (!data?.ok || !Array.isArray(data.result)) return;

    for (const upd of data.result) {
      const chatId = upd.message?.chat?.id;
      if (!chatId) continue;

      const text = upd.message?.text?.trim() ?? "";
      const contactPhone = upd.message?.contact?.phone_number;

      let candidate: string | null = null;
      if (text.startsWith("/start")) {
        const arg = text.replace(/^\/start\s*/i, "").trim();
        candidate = normalizeIraqPhone(arg);
      } else if (contactPhone) {
        candidate = normalizeIraqPhone(contactPhone);
      } else if (/^[\d+\s-]{9,16}$/.test(text)) {
        candidate = normalizeIraqPhone(text);
      }

      if (candidate) {
        await db
          .insert(telegramLinks)
          .values({
            phone: candidate,
            chatId: String(chatId),
            username: upd.message?.chat?.username ?? null,
            updatedAt: new Date(),
          })
          .onConflictDoUpdate({
            target: telegramLinks.phone,
            set: {
              chatId: String(chatId),
              username: upd.message?.chat?.username ?? null,
              updatedAt: new Date(),
            },
          });
      }
    }
  } catch (err) {
    console.error("[Telegram syncTelegramLinks Error]", err);
  }
}

/**
 * Sends a 6-digit Kurdish OTP to the user's Telegram via @xerakar_otp_bot (100% free & unlimited).
 * If the user hasn't clicked Start on the bot yet, returns `needsTelegramStart: true` with a 1-click link.
 */
export async function sendTelegramOTP(phone: string, code: string): Promise<SendTelegramResult> {
  const normalized = normalizeIraqPhone(phone);
  if (!normalized) {
    return { ok: false, error: "ژمارە مۆبایلەکە نادروستە" };
  }

  const { token } = getBotConfig();
  if (!token) {
    return { ok: false, error: "ڕێکخستنی بۆتی تێلەگرام لە سێرڤەر تەواو نییە" };
  }

  let [link] = await db
    .select()
    .from(telegramLinks)
    .where(eq(telegramLinks.phone, normalized))
    .limit(1);

  if (!link) {
    await syncTelegramLinks(token);
    [link] = await db
      .select()
      .from(telegramLinks)
      .where(eq(telegramLinks.phone, normalized))
      .limit(1);
  }

  if (!link) {
    return {
      ok: false,
      needsTelegramStart: true,
      telegramBotUrl: getTelegramStartUrl(normalized),
      error: "تکایە سەرەتا 1 جار کلیک لە «بەستنەوەی تێلەگرام» بکە و لە تێلەگرام Start دابگرە، پاشان دووبارە داوای کۆد بکە.",
    };
  }

  const text =
    `🔐 <b>کۆدی چوونەژوورەوەی سیستەمی خێراکار</b>\n\n` +
    `کۆدەکەت: <code>${code}</code>\n\n` +
    `⏱ ئەم کۆدە بۆ ماوەی <b>1 خولەک</b> کار دەکات.\n` +
    `<i>بۆ پاراستنی هەژمارەکەت، کۆدەکە مەدە بە هیچ کەسێک.</i>`;

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: link.chatId,
        text,
        parse_mode: "HTML",
      }),
      cache: "no-store",
    });

    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      console.error("[Telegram API Error]", res.status, detail);
      if (res.status === 403) {
        return {
          ok: false,
          needsTelegramStart: true,
          telegramBotUrl: getTelegramStartUrl(normalized),
          error: "تکایە بۆتی تێلەگرامی خێراکار Start بکەوە و دووبارە هەوڵ بدەرەوە.",
        };
      }
      return { ok: false, error: "نەتوانرا کۆدەکە بنێردرێت بۆ تێلەگرام" };
    }

    return { ok: true };
  } catch (err) {
    console.error("[Telegram Network Error]", err);
    return { ok: false, error: "هەڵەی پەیوەندی بە سێرڤەری تێلەگرامەوە ڕوویدا" };
  }
}
