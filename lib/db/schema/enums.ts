import { pgEnum, timestamp } from "drizzle-orm/pg-core";

/* ------------------------------------------------------------------ */
/* Enums                                                               */
/* ------------------------------------------------------------------ */

export const userRoleEnum = pgEnum("user_role", ["CUSTOMER", "TECHNICIAN", "ADMIN", "SUPER_ADMIN"]);

export const urgencyLevelEnum = pgEnum("urgency_level", ["NORMAL", "EMERGENCY"]);

export const bookingStatusEnum = pgEnum("booking_status", [
  "PENDING",
  "ACCEPTED",
  "ON_THE_WAY",
  "IN_PROGRESS",
  "COMPLETED",
  "CANCELLED",
  "REJECTED",
]);

/** Week starts on Saturday, as is common in Iraq / Kurdistan. */
export const dayOfWeekEnum = pgEnum("day_of_week", [
  "SATURDAY",
  "SUNDAY",
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
]);

/** Prices can be quoted in Iraqi dinar or US dollar. */
export const currencyEnum = pgEnum("currency", ["IQD", "USD"]);

export type UserRole = (typeof userRoleEnum.enumValues)[number];
export type UrgencyLevel = (typeof urgencyLevelEnum.enumValues)[number];
export type BookingStatus = (typeof bookingStatusEnum.enumValues)[number];
export type DayOfWeek = (typeof dayOfWeekEnum.enumValues)[number];
export type Currency = (typeof currencyEnum.enumValues)[number];

/* ------------------------------------------------------------------ */
/* Shared column helpers                                               */
/* ------------------------------------------------------------------ */

export const createdAt = () =>
  timestamp("created_at", { withTimezone: true, mode: "date" }).notNull().defaultNow();

/** `updated_at` is set by the DB on insert and by Drizzle on every update. */
export const updatedAt = () =>
  timestamp("updated_at", { withTimezone: true, mode: "date" })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date());

export const timestamps = () => ({ createdAt: createdAt(), updatedAt: updatedAt() });
