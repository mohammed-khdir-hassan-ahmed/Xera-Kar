import type { BookingStatus, Currency, UrgencyLevel, UserRole } from "@/lib/types";

export const APP_NAME = "خێراکار";
export const APP_TAGLINE = "تەکنیکاری متمانەپێکراو، لە چەند خولەکێکدا لە دەرگاکەتە";

/** Iraq / Kurdistan uses UTC+3 all year (no DST). */
export const UTC_OFFSET_HOURS = 3;

export const ROLE_LABELS: Record<UserRole, string> = {
  CUSTOMER: "کڕیار",
  TECHNICIAN: "تەکنیکار",
  ADMIN: "ئەدمین",
  SUPER_ADMIN: "سوپەر ئەدمین",
};

export function isAdminRole(role: UserRole | null | undefined): boolean {
  return role === "ADMIN" || role === "SUPER_ADMIN";
}

export function dashboardPathFor(role: UserRole) {
  if (role === "TECHNICIAN") return "/dashboard/technician";
  if (role === "ADMIN" || role === "SUPER_ADMIN") return "/dashboard/admin";
  return "/dashboard/customer";
}

/** Cities offered in sign-up, profile, and address forms (users can also type custom cities). */
export const CITIES = [
  "سلێمانی",
  "هەولێر",
  "دهۆک",
  "هەڵەبجە",
  "کەرکووک",
  "زاخۆ",
  "سۆران",
  "کۆیە",
  "ڕانیە",
  "قەڵادزێ",
  "چەمچەماڵ",
  "کەلار",
  "کفری",
  "دەربەندیخان",
  "دۆکان",
  "پێنجوێن",
  "شارباژێڕ",
  "شەقڵاوە",
  "ئاکرێ",
  "ئامێدی",
  "بەردەڕەش",
  "سێمێل",
  "مەخموور",
  "خانەقین",
  "دوزخورماتوو",
] as const;

export const CURRENCY_LABELS: Record<Currency, string> = {
  IQD: "د.ع",
  USD: "$",
};

export const AVAILABILITY_META = {
  available: {
    label: "بەردەستە",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30",
    dot: "bg-emerald-500",
  },
  busy: {
    label: "سەرقاڵە",
    className: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30",
    dot: "bg-rose-500",
  },
} as const;

export const STATUS_META: Record<BookingStatus, { label: string; className: string; dot: string }> = {
  PENDING: {
    label: "چاوەڕوانی",
    className: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30",
    dot: "bg-amber-500",
  },
  ACCEPTED: {
    label: "قبوڵکراو",
    className: "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30",
    dot: "bg-sky-500",
  },
  ON_THE_WAY: {
    label: "لە ڕێگادایە",
    className: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30",
    dot: "bg-indigo-500",
  },
  IN_PROGRESS: {
    label: "لە کاردایە",
    className: "bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/30",
    dot: "bg-violet-500",
  },
  COMPLETED: {
    label: "تەواوکراو",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30",
    dot: "bg-emerald-500",
  },
  CANCELLED: {
    label: "هەڵوەشاوە",
    className: "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-500/15 dark:text-slate-300 dark:border-slate-500/30",
    dot: "bg-slate-400",
  },
  REJECTED: {
    label: "ڕەتکراوە",
    className: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30",
    dot: "bg-rose-500",
  },
};

/** Order used for the customer's progress tracker. */
export const STATUS_FLOW: BookingStatus[] = ["PENDING", "ACCEPTED", "ON_THE_WAY", "IN_PROGRESS", "COMPLETED"];

/** Allowed status changes for the assigned technician. */
export const TECHNICIAN_TRANSITIONS: Partial<Record<BookingStatus, BookingStatus[]>> = {
  PENDING: ["ACCEPTED", "REJECTED"],
  ACCEPTED: ["ON_THE_WAY"],
  ON_THE_WAY: ["IN_PROGRESS"],
  IN_PROGRESS: ["COMPLETED"],
};

/** Allowed status changes for the customer who created the booking. */
export const CUSTOMER_TRANSITIONS: Partial<Record<BookingStatus, BookingStatus[]>> = {
  PENDING: ["CANCELLED"],
  ACCEPTED: ["CANCELLED"],
};

export const ACTIVE_STATUSES: BookingStatus[] = ["ACCEPTED", "ON_THE_WAY", "IN_PROGRESS"];

export const URGENCY_META: Record<UrgencyLevel, { label: string; hint: string }> = {
  NORMAL: { label: "ئاسایی", hint: "بەروار و کاتێکی گونجاو دیاری بکە" },
  EMERGENCY: { label: "فریاگوزاری", hint: "بە زووترین کات، لە ماوەی 1 کاتژمێردا" },
};

export const TECHNICIAN_SORT_OPTIONS = [
  { value: "recommended", label: "پێشنیارکراو" },
  { value: "rating", label: "بەرزترین هەڵسەنگاندن" },
  { value: "jobs", label: "زۆرترین کاری تەواوکراو" },
  { value: "fee_asc", label: "کەمترین نرخی پشکنین" },
  { value: "experience", label: "زۆرترین ئەزموون" },
] as const;

export type TechnicianSort = (typeof TECHNICIAN_SORT_OPTIONS)[number]["value"];

/** Cache tags used with `'use cache'` + `updateTag()`. */
export const CACHE_TAGS = {
  catalog: "catalog",
  technicians: "technicians",
  stats: "stats",
  banners: "banners",
} as const;
