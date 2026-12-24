import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  numeric,
  pgSequence,
  pgTable,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { services } from "./catalog";
import { bookingStatusEnum, createdAt, currencyEnum, timestamps, urgencyLevelEnum } from "./enums";
import { technicianProfiles } from "./technicians";
import { customerAddresses, users } from "./users";

/** Feeds the human-friendly booking code: REQ-1001, REQ-1002, … */
export const bookingCodeSeq = pgSequence("booking_code_seq", { startWith: 1001, increment: 1 });

/* ------------------------------------------------------------------ */
/* 8. bookings  (core table)                                           */
/* ------------------------------------------------------------------ */

export const bookings = pgTable(
  "bookings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** Generated atomically by the DB. Display it as `#REQ-1024`. */
    bookingCode: varchar("booking_code", { length: 20 })
      .notNull()
      .default(sql`('REQ-' || nextval('booking_code_seq'))`),
    /** RESTRICT: keep booking history — deactivate users instead of deleting them. */
    customerId: uuid("customer_id")
      .notNull()
      .references(() => users.id, { onDelete: "restrict" }),
    /** NULL while the request is open to every nearby technician. */
    technicianId: uuid("technician_id").references(() => technicianProfiles.id, { onDelete: "set null" }),
    serviceId: uuid("service_id")
      .notNull()
      .references(() => services.id, { onDelete: "restrict" }),
    /** RESTRICT: an address that was used by a booking cannot be hard-deleted. */
    addressId: uuid("address_id")
      .notNull()
      .references(() => customerAddresses.id, { onDelete: "restrict" }),
    problemDescription: text("problem_description").notNull(),
    /** Optional photo of the issue uploaded by the customer so technicians can estimate better. */
    problemImageUrl: text("problem_image_url"),
    urgencyLevel: urgencyLevelEnum("urgency_level").notNull().default("NORMAL"),
    /** Requested visit time. NULL = as soon as possible (typical for EMERGENCY). */
    scheduledAt: timestamp("scheduled_at", { withTimezone: true, mode: "date" }),
    status: bookingStatusEnum("status").notNull().default("PENDING"),
    quotedPrice: numeric("quoted_price", { precision: 12, scale: 2, mode: "number" }),
    finalPrice: numeric("final_price", { precision: 12, scale: 2, mode: "number" }),
    currency: currencyEnum("currency").notNull().default("IQD"),
    cancellationReason: text("cancellation_reason"),
    completedAt: timestamp("completed_at", { withTimezone: true, mode: "date" }),
    ...timestamps(),
  },
  (t) => [
    uniqueIndex("bookings_booking_code_uq").on(t.bookingCode),
    index("bookings_status_idx").on(t.status),
    index("bookings_customer_created_idx").on(t.customerId, t.createdAt.desc()),
    index("bookings_technician_status_idx").on(t.technicianId, t.status),
    index("bookings_service_id_idx").on(t.serviceId),
    index("bookings_address_id_idx").on(t.addressId),
    index("bookings_created_at_idx").on(t.createdAt.desc()),
    /** Open requests waiting for any technician — emergencies first. */
    index("bookings_open_queue_idx")
      .on(t.urgencyLevel, t.createdAt)
      .where(sql`${t.status} = 'PENDING' AND ${t.technicianId} IS NULL`),
    check("bookings_description_length_chk", sql`length(trim(${t.problemDescription})) >= 10`),
    check("bookings_quoted_price_chk", sql`${t.quotedPrice} IS NULL OR ${t.quotedPrice} >= 0`),
    check("bookings_final_price_chk", sql`${t.finalPrice} IS NULL OR ${t.finalPrice} >= 0`),
    /** completed_at is set exactly when the job is COMPLETED. */
    check(
      "bookings_completed_at_chk",
      sql`(${t.status} = 'COMPLETED') = (${t.completedAt} IS NOT NULL)`,
    ),
  ],
);

/* ------------------------------------------------------------------ */
/* 9. booking_status_logs  (audit trail)                               */
/* ------------------------------------------------------------------ */

export const bookingStatusLogs = pgTable(
  "booking_status_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    bookingId: uuid("booking_id")
      .notNull()
      .references(() => bookings.id, { onDelete: "cascade" }),
    status: bookingStatusEnum("status").notNull(),
    /** SET NULL keeps the log if the acting user is removed; NULL = system action. */
    changedByUserId: uuid("changed_by_user_id").references(() => users.id, { onDelete: "set null" }),
    note: text("note"),
    createdAt: createdAt(),
  },
  (t) => [
    index("booking_status_logs_booking_created_idx").on(t.bookingId, t.createdAt),
    index("booking_status_logs_changed_by_idx").on(t.changedByUserId),
  ],
);

/* ------------------------------------------------------------------ */
/* 10. reviews  (one per booking)                                      */
/* ------------------------------------------------------------------ */

export const reviews = pgTable(
  "reviews",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    bookingId: uuid("booking_id")
      .notNull()
      .references(() => bookings.id, { onDelete: "cascade" }),
    customerId: uuid("customer_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    technicianId: uuid("technician_id")
      .notNull()
      .references(() => technicianProfiles.id, { onDelete: "cascade" }),
    rating: smallint("rating").notNull(),
    comment: text("comment"),
    createdAt: createdAt(),
  },
  (t) => [
    uniqueIndex("reviews_booking_id_uq").on(t.bookingId),
    index("reviews_technician_created_idx").on(t.technicianId, t.createdAt.desc()),
    index("reviews_customer_id_idx").on(t.customerId),
    check("reviews_rating_range_chk", sql`${t.rating} BETWEEN 1 AND 5`),
  ],
);

/* ------------------------------------------------------------------ */
/* 11. notifications                                                   */
/* ------------------------------------------------------------------ */

export const notifications = pgTable(
  "notifications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    titleKu: varchar("title_ku", { length: 150 }).notNull(),
    messageKu: text("message_ku").notNull(),
    linkUrl: text("link_url"),
    isRead: boolean("is_read").notNull().default(false),
    createdAt: createdAt(),
  },
  (t) => [
    index("notifications_user_created_idx").on(t.userId, t.createdAt.desc()),
    /** Fast unread badge count. */
    index("notifications_user_unread_idx")
      .on(t.userId)
      .where(sql`${t.isRead} = false`),
  ],
);
