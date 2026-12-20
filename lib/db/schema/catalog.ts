import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  numeric,
  pgTable,
  text,
  unique,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import { currencyEnum, timestamps } from "./enums";

/* ------------------------------------------------------------------ */
/* 4. service_categories                                               */
/* ------------------------------------------------------------------ */

export const serviceCategories = pgTable(
  "service_categories",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    nameKu: varchar("name_ku", { length: 80 }).notNull(),
    slug: varchar("slug", { length: 80 }).notNull(),
    /** lucide-react icon name, e.g. "Zap", "Wrench". */
    iconName: varchar("icon_name", { length: 50 }).notNull(),
    /** Optional 3D illustration / custom image URL (ImageKit or /categories/*.jpg). */
    imageUrl: text("image_url"),
    descriptionKu: text("description_ku"),
    /** Display order in the UI (lower first). */
    sortOrder: integer("sort_order").notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),
    ...timestamps(),
  },
  (t) => [
    uniqueIndex("service_categories_slug_uq").on(t.slug),
    uniqueIndex("service_categories_name_ku_uq").on(t.nameKu),
    index("service_categories_is_active_idx").on(t.isActive, t.sortOrder),
    check("service_categories_slug_format_chk", sql`${t.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*$'`),
  ],
);

/* ------------------------------------------------------------------ */
/* 5. services                                                         */
/* ------------------------------------------------------------------ */

export const services = pgTable(
  "services",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** RESTRICT: deactivate a category (is_active=false) instead of deleting it. */
    categoryId: uuid("category_id")
      .notNull()
      .references(() => serviceCategories.id, { onDelete: "restrict" }),
    titleKu: varchar("title_ku", { length: 150 }).notNull(),
    descriptionKu: text("description_ku"),
    estimatedPriceMin: numeric("estimated_price_min", { precision: 12, scale: 2, mode: "number" }).notNull(),
    estimatedPriceMax: numeric("estimated_price_max", { precision: 12, scale: 2, mode: "number" }).notNull(),
    currency: currencyEnum("currency").notNull().default("IQD"),
    estimatedDurationMinutes: integer("estimated_duration_minutes").notNull(),
    isActive: boolean("is_active").notNull().default(true),
    ...timestamps(),
  },
  (t) => [
    index("services_category_id_idx").on(t.categoryId),
    index("services_is_active_idx").on(t.isActive),
    unique("services_category_title_uq").on(t.categoryId, t.titleKu),
    check("services_price_min_chk", sql`${t.estimatedPriceMin} >= 0`),
    check("services_price_range_chk", sql`${t.estimatedPriceMax} >= ${t.estimatedPriceMin}`),
    check("services_duration_chk", sql`${t.estimatedDurationMinutes} > 0`),
  ],
);

/* ------------------------------------------------------------------ */
/* 6. promo_banners (Hero Ad & Offer Carousel)                         */
/* ------------------------------------------------------------------ */

export const promoBanners = pgTable(
  "promo_banners",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    titleKu: varchar("title_ku", { length: 140 }).notNull(),
    subtitleKu: varchar("subtitle_ku", { length: 260 }),
    badgeKu: varchar("badge_ku", { length: 60 }),
    ctaLabelKu: varchar("cta_label_ku", { length: 60 }),
    linkUrl: text("link_url"),
    imageUrl: text("image_url").notNull(),
    sortOrder: integer("sort_order").notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),
    ...timestamps(),
  },
  (t) => [index("promo_banners_active_order_idx").on(t.isActive, t.sortOrder)],
);

/* ------------------------------------------------------------------ */
/* 7. site_feedbacks (Moderated Public Testimonials)                   */
/* ------------------------------------------------------------------ */

export const siteFeedbacks = pgTable(
  "site_feedbacks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    authorName: varchar("author_name", { length: 120 }).notNull(),
    city: varchar("city", { length: 80 }).notNull(),
    serviceLabel: varchar("service_label", { length: 120 }),
    rating: integer("rating").notNull().default(5),
    comment: text("comment").notNull(),
    /** PENDING | APPROVED | REJECTED */
    status: varchar("status", { length: 20 }).notNull().default("PENDING"),
    ...timestamps(),
  },
  (t) => [index("site_feedbacks_status_idx").on(t.status, t.createdAt)],
);
