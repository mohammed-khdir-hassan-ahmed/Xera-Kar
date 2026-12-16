import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  numeric,
  pgTable,
  real,
  text,
  time,
  unique,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { services } from "./catalog";
import { createdAt, currencyEnum, dayOfWeekEnum, timestamps } from "./enums";
import { users } from "./users";

/* ------------------------------------------------------------------ */
/* 3. technician_profiles  (1:1 with users)                            */
/* ------------------------------------------------------------------ */

export const technicianProfiles = pgTable(
  "technician_profiles",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    bio: text("bio"),
    yearsOfExperience: integer("years_of_experience").notNull().default(0),
    city: varchar("city", { length: 80 }).notNull(),
    /** Neighbourhoods / districts the technician covers inside `city`. */
    serviceArea: text("service_area")
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    baseVisitFee: numeric("base_visit_fee", { precision: 12, scale: 2, mode: "number" }).notNull().default(0),
    currency: currencyEnum("currency").notNull().default("IQD"),
    isVerified: boolean("is_verified").notNull().default(false),
    /** Live "available / busy" switch. New technicians start offline until verified. */
    isAvailable: boolean("is_available").notNull().default(false),
    /** Denormalised stats — keep in sync with `refreshTechnicianStats()` (lib/db/stats.ts). */
    averageRating: real("average_rating").notNull().default(0),
    totalReviews: integer("total_reviews").notNull().default(0),
    completedJobsCount: integer("completed_jobs_count").notNull().default(0),
    ...timestamps(),
  },
  (t) => [
    uniqueIndex("technician_profiles_user_id_uq").on(t.userId),
    index("technician_profiles_city_idx").on(t.city),
    index("technician_profiles_is_available_idx").on(t.isAvailable),
    index("technician_profiles_is_verified_idx").on(t.isVerified),
    /** Main dispatch lookup: verified + available technicians in a city, best rated first. */
    index("technician_profiles_dispatch_idx")
      .on(t.city, t.averageRating.desc())
      .where(sql`${t.isVerified} = true AND ${t.isAvailable} = true`),
    /** Supports `service_area @> ARRAY['عەینکاوە']` lookups. */
    index("technician_profiles_service_area_gin_idx").using("gin", t.serviceArea),
    check("technician_profiles_experience_chk", sql`${t.yearsOfExperience} BETWEEN 0 AND 70`),
    check("technician_profiles_fee_chk", sql`${t.baseVisitFee} >= 0`),
    check("technician_profiles_rating_chk", sql`${t.averageRating} BETWEEN 0 AND 5`),
    check("technician_profiles_counts_chk", sql`${t.totalReviews} >= 0 AND ${t.completedJobsCount} >= 0`),
  ],
);

/* ------------------------------------------------------------------ */
/* 6. technician_services  (M:N technicians <-> services)              */
/* ------------------------------------------------------------------ */

export const technicianServices = pgTable(
  "technician_services",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    technicianId: uuid("technician_id")
      .notNull()
      .references(() => technicianProfiles.id, { onDelete: "cascade" }),
    serviceId: uuid("service_id")
      .notNull()
      .references(() => services.id, { onDelete: "cascade" }),
    /** Overrides the service's estimated price for this technician. */
    customPrice: numeric("custom_price", { precision: 12, scale: 2, mode: "number" }),
    createdAt: createdAt(),
  },
  (t) => [
    unique("technician_services_technician_service_uq").on(t.technicianId, t.serviceId),
    /** technician_id is covered by the unique index above (leading column). */
    index("technician_services_service_id_idx").on(t.serviceId),
    check("technician_services_custom_price_chk", sql`${t.customPrice} IS NULL OR ${t.customPrice} >= 0`),
  ],
);

/* ------------------------------------------------------------------ */
/* 7. technician_schedules                                             */
/* ------------------------------------------------------------------ */

export const technicianSchedules = pgTable(
  "technician_schedules",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    technicianId: uuid("technician_id")
      .notNull()
      .references(() => technicianProfiles.id, { onDelete: "cascade" }),
    dayOfWeek: dayOfWeekEnum("day_of_week").notNull(),
    /** Postgres `time` — read/written as strings like "08:00". */
    startTime: time("start_time").notNull(),
    endTime: time("end_time").notNull(),
    isWorkingDay: boolean("is_working_day").notNull().default(true),
    ...timestamps(),
  },
  (t) => [
    /** One row per technician per weekday (also serves as the technician_id index). */
    unique("technician_schedules_technician_day_uq").on(t.technicianId, t.dayOfWeek),
    check("technician_schedules_time_range_chk", sql`${t.endTime} > ${t.startTime}`),
  ],
);
