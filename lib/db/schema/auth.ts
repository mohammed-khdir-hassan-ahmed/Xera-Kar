import { sql } from "drizzle-orm";
import { boolean, check, index, integer, pgTable, smallint, text, timestamp, uuid, varchar } from "drizzle-orm/pg-core";
import { createdAt } from "./enums";
import { users } from "./users";

/* ------------------------------------------------------------------ */
/* 12. email_otps (legacy email codes)                                 */
/* ------------------------------------------------------------------ */

export const emailOtps = pgTable(
  "email_otps",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    email: varchar("email", { length: 255 }).notNull(),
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

/* ------------------------------------------------------------------ */
/* 13. otp_codes (WhatsApp OTP verification codes via Green API)       */
/* ------------------------------------------------------------------ */

export const otpCodes = pgTable(
  "otp_codes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    phone: varchar("phone", { length: 20 }).notNull(),
    codeHash: text("code_hash").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true, mode: "date" }).notNull(),
    attempts: integer("attempts").notNull().default(0),
    isUsed: boolean("is_used").notNull().default(false),
    createdAt: createdAt(),
  },
  (t) => [
    index("otp_codes_phone_expires_idx").on(t.phone, t.expiresAt),
    check("otp_codes_attempts_chk", sql`${t.attempts} >= 0`),
  ],
);

/* ------------------------------------------------------------------ */
/* 14. sessions (HttpOnly cookie-backed DB sessions)                   */
/* ------------------------------------------------------------------ */

export const sessions = pgTable(
  "sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tokenHash: text("token_hash").notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true, mode: "date" }).notNull(),
    userAgent: text("user_agent"),
    ipAddress: varchar("ip_address", { length: 64 }),
    createdAt: createdAt(),
  },
  (t) => [index("sessions_user_expires_idx").on(t.userId, t.expiresAt)],
);

/* ------------------------------------------------------------------ */
/* 15. telegram_links (phone -> Telegram chat_id for unlimited OTPs)   */
/* ------------------------------------------------------------------ */

export const telegramLinks = pgTable("telegram_links", {
  phone: varchar("phone", { length: 20 }).primaryKey(),
  chatId: varchar("chat_id", { length: 64 }).notNull(),
  username: varchar("username", { length: 100 }),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "date" }).defaultNow().notNull(),
});

export type EmailOtp = typeof emailOtps.$inferSelect;
export type OtpCode = typeof otpCodes.$inferSelect;
export type SessionRow = typeof sessions.$inferSelect;
export type TelegramLink = typeof telegramLinks.$inferSelect;
