import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  doublePrecision,
  index,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { timestamps, userRoleEnum } from "./enums";

/* ------------------------------------------------------------------ */
/* 1. users                                                            */
/* ------------------------------------------------------------------ */

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    fullName: varchar("full_name", { length: 120 }).notNull(),
    /** Always store lower-cased; uniqueness is also enforced case-insensitively. */
    email: varchar("email", { length: 255 }).notNull(),
    /** Field contact number, e.g. 07501234567 or +9647501234567. */
    phone: varchar("phone", { length: 20 }).notNull(),
    /** NULL for accounts created with Google or an email code (no password set). */
    passwordHash: text("password_hash"),
    /** Set when the user proves ownership of the email (OTP code or Google). */
    emailVerifiedAt: timestamp("email_verified_at", { withTimezone: true, mode: "date" }),
    /** Google account id (`sub`) for "Sign in with Google". */
    googleId: varchar("google_id", { length: 64 }),
    /** Clerk user id (e.g. `user_2abc...`) — Clerk handles sign-in, OTP codes and sessions. */
    clerkId: varchar("clerk_id", { length: 64 }),
    avatarUrl: text("avatar_url"),
    role: userRoleEnum("role").notNull().default("CUSTOMER"),
    isActive: boolean("is_active").notNull().default(true),
    isProfileCompleted: boolean("is_profile_completed").notNull().default(true),
    ...timestamps(),
  },
  (t) => [
    uniqueIndex("users_email_lower_uq").on(sql`lower(${t.email})`),
    uniqueIndex("users_phone_uq").on(t.phone),
    uniqueIndex("users_google_id_uq").on(t.googleId).where(sql`${t.googleId} IS NOT NULL`),
    uniqueIndex("users_clerk_id_uq").on(t.clerkId).where(sql`${t.clerkId} IS NOT NULL`),
    index("users_role_idx").on(t.role),
    index("users_is_active_idx").on(t.isActive),
    check("users_phone_format_chk", sql`${t.phone} ~ '^\\+?[0-9]{7,15}$'`),
    check("users_email_format_chk", sql`position('@' in ${t.email}) > 1`),
    check("users_full_name_not_blank_chk", sql`length(trim(${t.fullName})) > 0`),
  ],
);

/* ------------------------------------------------------------------ */
/* 2. customer_addresses                                               */
/* ------------------------------------------------------------------ */

export const customerAddresses = pgTable(
  "customer_addresses",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    label: varchar("label", { length: 50 }).notNull(),
    city: varchar("city", { length: 80 }).notNull(),
    districtOrNeighborhood: varchar("district_or_neighborhood", { length: 120 }).notNull(),
    addressDetails: text("address_details").notNull(),
    latitude: doublePrecision("latitude"),
    longitude: doublePrecision("longitude"),
    isDefault: boolean("is_default").notNull().default(false),
    ...timestamps(),
  },
  (t) => [
    index("customer_addresses_user_id_idx").on(t.userId),
    index("customer_addresses_city_idx").on(t.city),
    /** A customer can have at most one default address. */
    uniqueIndex("customer_addresses_one_default_per_user_uq")
      .on(t.userId)
      .where(sql`${t.isDefault} = true`),
    /**
     * Both coordinates or neither, and within valid ranges.
     * (Written so it never evaluates to NULL — a NULL CHECK result counts as "pass".)
     */
    check(
      "customer_addresses_coordinates_chk",
      sql`(${t.latitude} IS NULL) = (${t.longitude} IS NULL) AND (${t.latitude} IS NULL OR (${t.latitude} BETWEEN -90 AND 90 AND ${t.longitude} BETWEEN -180 AND 180))`,
    ),
  ],
);
