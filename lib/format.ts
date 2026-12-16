/**
 * Deterministic formatting helpers.
 * We avoid locale-dependent `Intl` output for Kurdish so that server and
 * browser always render identical strings (no hydration mismatches).
 */
import { CURRENCY_LABELS, UTC_OFFSET_HOURS } from "@/lib/constants";
import type { Currency } from "@/lib/types";

const KU_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];

/** Convert western digits in a string to Eastern Arabic (Kurdish) digits. */
export function toKuDigits(value: string | number): string {
  return String(value).replace(/\d/g, (d) => KU_DIGITS[Number(d)]);
}

function group(amount: number) {
  return Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/** 25000 -> "٢٥,٠٠٠ د.ع" ; 30 USD -> "$٣٠" */
export function formatPrice(amount: number, currency: Currency = "IQD"): string {
  const n = toKuDigits(group(amount));
  return currency === "USD" ? `${CURRENCY_LABELS.USD}${n}` : `${n} ${CURRENCY_LABELS.IQD}`;
}

export function formatPriceRange(from: number, to?: number | null, currency: Currency = "IQD"): string {
  if (!to || to === from) return formatPrice(from, currency);
  if (currency === "USD") return `${formatPrice(from, currency)} - ${formatPrice(to, currency)}`;
  return `${toKuDigits(group(from))} - ${formatPrice(to, currency)}`;
}

/** 4.85 -> "٤.٩" */
export function formatRating(rating: number): string {
  return toKuDigits(rating.toFixed(1));
}

/** Shift a timestamp to Kurdistan local time (UTC+3) and split it. */
function localParts(iso: string) {
  const d = new Date(new Date(iso).getTime() + UTC_OFFSET_HOURS * 3600_000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    date: `${pad(d.getUTCDate())}/${pad(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`,
    time: `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`,
  };
}

/** ISO timestamp -> "١٥/١٢/٢٠٢٦" (Kurdistan local date) */
export function formatDate(iso: string): string {
  return toKuDigits(localParts(iso).date);
}

/** ISO timestamp -> "١٥/١٢/٢٠٢٦ - ١٤:٣٠" (Kurdistan local time) */
export function formatDateTime(iso: string): string {
  const { date, time } = localParts(iso);
  return toKuDigits(`${date} - ${time}`);
}

/** Build a UTC Date from a local (UTC+3) date "YYYY-MM-DD" and time "HH:mm". */
export function localToDate(date: string, time: string): Date {
  const sign = UTC_OFFSET_HOURS >= 0 ? "+" : "-";
  const offset = `${sign}${String(Math.abs(UTC_OFFSET_HOURS)).padStart(2, "0")}:00`;
  return new Date(`${date}T${time}:00${offset}`);
}

/** "Ahmad Karim" -> "AK", "ئاراس کەریم" -> "ئک" */
export function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("");
}
