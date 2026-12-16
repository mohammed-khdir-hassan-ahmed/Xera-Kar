import { sql } from "drizzle-orm";
import { check, index, pgTable, smallint, text, timestamp, uuid, varchar } from "drizzle-orm/pg-core";
import { createdAt } from "./enums";

/* ------------------------------------------------------------------ */
/* 12. email_otps  (one-time sign-in codes sent by email)              */
/* ------------------------------------------------------------------ */

export const emailOtps = pgTable(
  "email_otps",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** Lower-cased email the code was sent to (may not belong to a user yet). */
    email: varchar("email", { length: 255 }).notNull(),
    /** HMAC-SHA256 of the 6-digit code — the plain code is never stored. */
    codeHash: text("code_hash").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true, mode: "date" }).notNull(),
    attempts: smallint("attempts").notNull().default(0),
    consumedAt: timestamp("consumed_at", { withTimezone: true, mode: "date" }),
    createdAt: createdAt(),
  },
  (t) => [
    index("email_otps_email_created_idx").on(t.email, t.createdAt.desc()),
    check("email_otps_attempts_chk", sql`${t.attempts} >= 0`),
  ],
);

export type EmailOtp = typeof emailOtps.$inferSelect;
