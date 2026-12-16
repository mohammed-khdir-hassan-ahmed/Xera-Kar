import "server-only";

import { and, asc, desc, eq, inArray, sql, type SQL } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { CACHE_TAGS, type TechnicianSort } from "@/lib/constants";
import { db } from "@/lib/db";
import { bookings, reviews, serviceCategories, services, technicianProfiles, technicianServices, users } from "@/lib/db/schema";
import type { CategoryRef, TechnicianView } from "@/lib/types";

/* ------------------------------------------------------------------ */
/* Internal loader (uncached)                                          */
/* ------------------------------------------------------------------ */

async function loadTechnicians(conditions: SQL[], limit = 60): Promise<TechnicianView[]> {
  const rows = await db
    .select({ profile: technicianProfiles, fullName: users.fullName, avatarUrl: users.avatarUrl })
    .from(technicianProfiles)
    .innerJoin(users, eq(users.id, technicianProfiles.userId))
    .where(and(eq(users.isActive, true), ...conditions))
    .orderBy(
      desc(technicianProfiles.isAvailable),
      desc(technicianProfiles.averageRating),
      desc(technicianProfiles.completedJobsCount),
    )
    .limit(limit);

  if (rows.length === 0) return [];

  const offered = await db
    .select({
      technicianId: technicianServices.technicianId,
      id: services.id,
      titleKu: services.titleKu,
      customPrice: technicianServices.customPrice,
      priceMin: services.estimatedPriceMin,
      priceMax: services.estimatedPriceMax,
      slug: serviceCategories.slug,
      nameKu: serviceCategories.nameKu,
      iconName: serviceCategories.iconName,
    })
    .from(technicianServices)
    .innerJoin(services, eq(services.id, technicianServices.serviceId))
    .innerJoin(serviceCategories, eq(serviceCategories.id, services.categoryId))
    .where(
      and(
        inArray(
          technicianServices.technicianId,
          rows.map((r) => r.profile.id),
        ),
        eq(services.isActive, true),
      ),
    )
    .orderBy(asc(serviceCategories.sortOrder), asc(services.titleKu));

  return rows.map(({ profile, fullName, avatarUrl }) => {
    const mine = offered.filter((s) => s.technicianId === profile.id);
    const categories = new Map<string, CategoryRef>();
    for (const s of mine) categories.set(s.slug, { slug: s.slug, nameKu: s.nameKu, iconName: s.iconName });

    return {
      id: profile.id,
      userId: profile.userId,
      fullName,
      avatarUrl,
      bio: profile.bio,
      city: profile.city,
      serviceArea: profile.serviceArea,
      yearsOfExperience: profile.yearsOfExperience,
      baseVisitFee: profile.baseVisitFee,
      currency: profile.currency,
      isVerified: profile.isVerified,
      isAvailable: profile.isAvailable,
      averageRating: profile.averageRating,
      totalReviews: profile.totalReviews,
      completedJobsCount: profile.completedJobsCount,
      categories: [...categories.values()],
      services: mine.map((s) => ({
        id: s.id,
        titleKu: s.titleKu,
        categorySlug: s.slug,
        customPrice: s.customPrice,
        priceMin: s.priceMin,
        priceMax: s.priceMax,
      })),
    };
  });
}

/* ------------------------------------------------------------------ */
/* Public, cached queries (verified technicians only)                  */
/* ------------------------------------------------------------------ */

export type { TechnicianSort };

export interface TechnicianFilters {
  category?: string;
  city?: string;
  onlyAvailable?: boolean;
  query?: string;
  sort?: TechnicianSort;
  limit?: number;
}

export async function getTechnicians(filters: TechnicianFilters = {}): Promise<TechnicianView[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.technicians);

  const conditions: SQL[] = [eq(technicianProfiles.isVerified, true)];
  if (filters.city) conditions.push(eq(technicianProfiles.city, filters.city));
  if (filters.onlyAvailable) conditions.push(eq(technicianProfiles.isAvailable, true));
  if (filters.category) {
    conditions.push(sql`exists (
      select 1 from technician_services ts
      join services s on s.id = ts.service_id
      join service_categories c on c.id = s.category_id
      where ts.technician_id = ${technicianProfiles.id} and s.is_active and c.slug = ${filters.category}
    )`);
  }
  const items = await loadTechnicians(conditions, filters.limit);

  const q = filters.query?.trim().toLowerCase();
  const filtered = q
    ? items.filter(
        (t) =>
          t.fullName.toLowerCase().includes(q) ||
          t.city.toLowerCase().includes(q) ||
          (t.bio?.toLowerCase().includes(q) ?? false) ||
          t.serviceArea.some((a) => a.toLowerCase().includes(q)) ||
          t.categories.some((c) => c.nameKu.toLowerCase().includes(q)) ||
          t.services.some((s) => s.titleKu.toLowerCase().includes(q)),
      )
    : items;

  switch (filters.sort) {
    case "rating":
      return [...filtered].sort((a, b) => b.averageRating - a.averageRating || b.totalReviews - a.totalReviews);
    case "jobs":
      return [...filtered].sort((a, b) => b.completedJobsCount - a.completedJobsCount);
    case "fee_asc":
      return [...filtered].sort((a, b) => a.baseVisitFee - b.baseVisitFee);
    case "experience":
      return [...filtered].sort((a, b) => b.yearsOfExperience - a.yearsOfExperience);
    default:
      return filtered;
  }
}

export async function getFeaturedTechnicians(limit = 4): Promise<TechnicianView[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.technicians);
  return loadTechnicians([eq(technicianProfiles.isVerified, true)], limit);
}

/** A verified technician by profile id (used when booking a specific technician). */
export async function getTechnicianById(id: string): Promise<TechnicianView | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.technicians);
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const [technician] = await loadTechnicians([eq(technicianProfiles.id, id), eq(technicianProfiles.isVerified, true)], 1);
  return technician ?? null;
}

/** Cities that have at least one verified technician. */
export async function getTechnicianCities(): Promise<string[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.technicians);
  const rows = await db
    .selectDistinct({ city: technicianProfiles.city })
    .from(technicianProfiles)
    .where(eq(technicianProfiles.isVerified, true))
    .orderBy(asc(technicianProfiles.city));
  return rows.map((r) => r.city);
}

export interface PlatformStats {
  technicians: number;
  completedJobs: number;
  averageRating: number;
  cities: number;
}

export async function getPlatformStats(): Promise<PlatformStats> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.stats, CACHE_TAGS.technicians);

  const result = await db.execute<{ technicians: number; completed: number; rating: string | null; cities: number }>(sql`
    select
      (select count(*) from technician_profiles tp join users u on u.id = tp.user_id where tp.is_verified and u.is_active)::int as technicians,
      (select count(*) from bookings where status = 'COMPLETED')::int as completed,
      (select round(avg(rating)::numeric, 1) from reviews) as rating,
      (select count(distinct city) from technician_profiles where is_verified)::int as cities
  `);
  const row = result.rows[0];
  return {
    technicians: Number(row?.technicians ?? 0),
    completedJobs: Number(row?.completed ?? 0),
    averageRating: Number(row?.rating ?? 0),
    cities: Number(row?.cities ?? 0),
  };
}

/* ------------------------------------------------------------------ */
/* Private (uncached) — the signed-in technician's own profile         */
/* ------------------------------------------------------------------ */

export async function getTechnicianProfileForUser(userId: string): Promise<TechnicianView | null> {
  const [technician] = await loadTechnicians([eq(technicianProfiles.userId, userId)], 1);
  return technician ?? null;
}

export interface TechnicianReviewItem {
  id: string;
  customerName: string;
  serviceTitle: string;
  rating: number;
  comment: string | null;
  createdAt: string;
}

/** Public customer reviews for a specific technician. */
export async function getTechnicianReviews(technicianId: string, limit = 12): Promise<TechnicianReviewItem[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(CACHE_TAGS.technicians, CACHE_TAGS.stats);
  if (!/^[0-9a-f-]{36}$/i.test(technicianId)) return [];

  const rows = await db
    .select({
      id: reviews.id,
      customerName: users.fullName,
      serviceTitle: services.titleKu,
      rating: reviews.rating,
      comment: reviews.comment,
      createdAt: reviews.createdAt,
    })
    .from(reviews)
    .innerJoin(users, eq(users.id, reviews.customerId))
    .innerJoin(bookings, eq(bookings.id, reviews.bookingId))
    .innerJoin(services, eq(services.id, bookings.serviceId))
    .where(eq(reviews.technicianId, technicianId))
    .orderBy(desc(reviews.createdAt))
    .limit(limit);

  return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }));
}
