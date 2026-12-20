import "server-only";

import { and, asc, eq, sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { CACHE_TAGS } from "@/lib/constants";
import { db } from "@/lib/db";
import { serviceCategories, services, technicianProfiles, technicianServices } from "@/lib/db/schema";
import type { CategoryView, ServiceView } from "@/lib/types";

/** Active categories with the number of verified technicians offering them. */
export async function getCategories(): Promise<CategoryView[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.catalog, CACHE_TAGS.technicians);

  const rows = await db
    .select({
      id: serviceCategories.id,
      slug: serviceCategories.slug,
      nameKu: serviceCategories.nameKu,
      iconName: serviceCategories.iconName,
      imageUrl: serviceCategories.imageUrl,
      descriptionKu: serviceCategories.descriptionKu,
      technicianCount: sql<number>`count(distinct ${technicianProfiles.id}) filter (where ${technicianProfiles.isVerified})`.mapWith(Number),
    })
    .from(serviceCategories)
    .leftJoin(services, and(eq(services.categoryId, serviceCategories.id), eq(services.isActive, true)))
    .leftJoin(technicianServices, eq(technicianServices.serviceId, services.id))
    .leftJoin(technicianProfiles, eq(technicianProfiles.id, technicianServices.technicianId))
    .where(eq(serviceCategories.isActive, true))
    .groupBy(serviceCategories.id)
    .orderBy(asc(serviceCategories.sortOrder), asc(serviceCategories.nameKu));

  return rows;
}

/** All active services in active categories, grouped by category order. */
export async function getServices(): Promise<ServiceView[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.catalog);

  return db
    .select({
      id: services.id,
      categoryId: services.categoryId,
      categorySlug: serviceCategories.slug,
      titleKu: services.titleKu,
      descriptionKu: services.descriptionKu,
      priceMin: services.estimatedPriceMin,
      priceMax: services.estimatedPriceMax,
      currency: services.currency,
      durationMinutes: services.estimatedDurationMinutes,
    })
    .from(services)
    .innerJoin(serviceCategories, eq(serviceCategories.id, services.categoryId))
    .where(and(eq(services.isActive, true), eq(serviceCategories.isActive, true)))
    .orderBy(asc(serviceCategories.sortOrder), asc(services.titleKu));
}
