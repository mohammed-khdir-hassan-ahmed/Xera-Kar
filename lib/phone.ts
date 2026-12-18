/**
 * Iraqi mobile phone normalization & Green API chatId formatting.
 * Accepts: 0770..., 770..., +964770..., 00964770..., 964770...
 * Returns canonical 13-digit format: 9647XXXXXXXXX (or null if invalid).
 */
export function normalizeIraqPhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");

  if (/^07\d{9}$/.test(digits)) {
    return `964${digits.slice(1)}`;
  }
  if (/^7\d{9}$/.test(digits)) {
    return `964${digits}`;
  }
  if (/^009647\d{9}$/.test(digits)) {
    return digits.slice(2);
  }
  if (/^9647\d{9}$/.test(digits)) {
    return digits;
  }
  return null;
}

/** Converts normalized phone (9647XXXXXXXXX) to local Iraqi display (07XXXXXXXXX). */
export function toLocalIraqPhone(phone: string): string {
  const norm = normalizeIraqPhone(phone);
  return norm ? `0${norm.slice(3)}` : phone;
}

/** Formats a normalized phone number as a Green API WhatsApp chatId. */
export function phoneToGreenApiChatId(phone: string): string {
  const norm = normalizeIraqPhone(phone);
  if (!norm) throw new Error("ژمارە مۆبایل نادروستە");
  return `${norm}@c.us`;
}
