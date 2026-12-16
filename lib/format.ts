/**
 * Deterministic formatting helpers.
 * All numbers, prices, ratings and dates use crisp Western / English digits (0-9)
 * with `tabular-nums`-friendly grouping so server and browser always match.
 */
import { CURRENCY_LABELS, UTC_OFFSET_HOURS } from "@/lib/constants";
import type { Currency } from "@/lib/types";

const EASTERN_TO_WESTERN: Record<string, string> = {
  "٠": "0",
  "١": "1",
  "٢": "2",
  "٣": "3",
  "٤": "4",
  "٥": "5",
  "٦": "6",
  "٧": "7",
  "٨": "8",
  "٩": "9",
};

/** Normalize any digits to crisp English / Western digits (0-9). */
export function toEnDigits(value: string | number): string {
  return String(value).replace(/[٠-٩]/g, (d) => EASTERN_TO_WESTERN[d] ?? d);
}

/** Kept as an alias so existing callers output English digits cleanly. */
export const toKuDigits = toEnDigits;

export function formatNumber(amount: number): string {
  return Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/** 25000 -> "25,000 د.ع" ; 30 USD -> "$30" */
export function formatPrice(amount: number, currency: Currency = "IQD"): string {
  const n = formatNumber(amount);
  return currency === "USD" ? `${CURRENCY_LABELS.USD}${n}` : `${n} ${CURRENCY_LABELS.IQD}`;
}

export function formatPriceRange(from: number, to?: number | null, currency: Currency = "IQD"): string {
  if (!to || to === from) return formatPrice(from, currency);
  if (currency === "USD") return `${formatPrice(from, currency)} - ${formatPrice(to, currency)}`;
  return `${formatNumber(from)} - ${formatPrice(to, currency)}`;
}

/** 4.85 -> "4.9" */
export function formatRating(rating: number): string {
  return rating.toFixed(1);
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

/** ISO timestamp -> "15/12/2026" (Kurdistan local date) */
export function formatDate(iso: string): string {
  return localParts(iso).date;
}

/** ISO timestamp -> "15/12/2026 · 14:30" (Kurdistan local time) */
export function formatDateTime(iso: string): string {
  const { date, time } = localParts(iso);
  return `${date} · ${time}`;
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
