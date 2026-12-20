import "server-only";

import { asc, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  bookings,
  serviceCategories,
  services,
  technicianProfiles,
  technicianServices,
  users,
} from "@/lib/db/schema";
import type { Currency, UserRole } from "@/lib/types";

export interface AdminCategoryRow {
  id: string;
  nameKu: string;
  slug: string;
  iconName: string;
  imageUrl: string | null;
  descriptionKu: string | null;
  sortOrder: number;
  isActive: boolean;
  serviceCount: number;
  technicianCount: number;
}

export interface AdminServiceRow {
  id: string;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  titleKu: string;
  descriptionKu: string | null;
  estimatedPriceMin: number;
  estimatedPriceMax: number;
  currency: Currency;
  estimatedDurationMinutes: number;
  isActive: boolean;
  bookingCount: number;
}

export interface AdminTechnicianRow {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  avatarUrl: string | null;
  bio: string | null;
  city: string;
  serviceArea: string[];
  yearsOfExperience: number;
  baseVisitFee: number;
  currency: Currency;
  isVerified: boolean;
  isAvailable: boolean;
  isActive: boolean;
  averageRating: number;
  totalReviews: number;
  completedJobsCount: number;
  serviceIds: string[];
  categoryNames: string[];
  createdAt: string;
}

export interface AdminUserRow {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  isActive: boolean;
  hasClerk: boolean;
  avatarUrl: string | null;
  createdAt: string;
}

/** All service categories (active and inactive) with service and technician counts. */
export async function getAdminCategories(): Promise<AdminCategoryRow[]> {
  const rows = await db
    .select({
      id: serviceCategories.id,
      nameKu: serviceCategories.nameKu,
      slug: serviceCategories.slug,
      iconName: serviceCategories.iconName,
      imageUrl: serviceCategories.imageUrl,
      descriptionKu: serviceCategories.descriptionKu,
      sortOrder: serviceCategories.sortOrder,
      isActive: serviceCategories.isActive,
      serviceCount: sql<number>`count(distinct ${services.id})`.mapWith(Number),
      technicianCount: sql<number>`count(distinct ${technicianServices.technicianId})`.mapWith(Number),
    })
    .from(serviceCategories)
    .leftJoin(services, eq(services.categoryId, serviceCategories.id))
    .leftJoin(technicianServices, eq(technicianServices.serviceId, services.id))
    .groupBy(serviceCategories.id)
    .orderBy(asc(serviceCategories.sortOrder), asc(serviceCategories.nameKu));

  return rows;
}

/** All services (active and inactive) with category info and booking count. */
export async function getAdminServices(): Promise<AdminServiceRow[]> {
  const rows = await db
    .select({
      id: services.id,
      categoryId: services.categoryId,
      categoryName: serviceCategories.nameKu,
      categorySlug: serviceCategories.slug,
      titleKu: services.titleKu,
      descriptionKu: services.descriptionKu,
      estimatedPriceMin: services.estimatedPriceMin,
      estimatedPriceMax: services.estimatedPriceMax,
      currency: services.currency,
      estimatedDurationMinutes: services.estimatedDurationMinutes,
      isActive: services.isActive,
      bookingCount: sql<number>`count(distinct ${bookings.id})`.mapWith(Number),
    })
    .from(services)
    .innerJoin(serviceCategories, eq(serviceCategories.id, services.categoryId))
    .leftJoin(bookings, eq(bookings.serviceId, services.id))
    .groupBy(services.id, serviceCategories.id)
    .orderBy(asc(serviceCategories.sortOrder), asc(services.titleKu));

  return rows;
}

/** All technicians (verified or not), unverified first then newest first, with their offered service IDs. */
export async function getAllTechniciansForAdmin(): Promise<AdminTechnicianRow[]> {
  const rows = await db
    .select({
      id: technicianProfiles.id,
      userId: technicianProfiles.userId,
      fullName: users.fullName,
      email: users.email,
      phone: users.phone,
      avatarUrl: users.avatarUrl,
      bio: technicianProfiles.bio,
      city: technicianProfiles.city,
      serviceArea: technicianProfiles.serviceArea,
      yearsOfExperience: technicianProfiles.yearsOfExperience,
      baseVisitFee: technicianProfiles.baseVisitFee,
      currency: technicianProfiles.currency,
      isVerified: technicianProfiles.isVerified,
      isAvailable: technicianProfiles.isAvailable,
      isActive: users.isActive,
      averageRating: technicianProfiles.averageRating,
      totalReviews: technicianProfiles.totalReviews,
      completedJobsCount: technicianProfiles.completedJobsCount,
      createdAt: technicianProfiles.createdAt,
    })
    .from(technicianProfiles)
    .innerJoin(users, eq(users.id, technicianProfiles.userId))
    .orderBy(technicianProfiles.isVerified, desc(technicianProfiles.createdAt));

  if (rows.length === 0) return [];

  const offered = await db
    .select({
      technicianId: technicianServices.technicianId,
      serviceId: technicianServices.serviceId,
      categoryName: serviceCategories.nameKu,
    })
    .from(technicianServices)
    .innerJoin(services, eq(services.id, technicianServices.serviceId))
    .innerJoin(serviceCategories, eq(serviceCategories.id, services.categoryId))
    .where(
      inArray(
        technicianServices.technicianId,
        rows.map((r) => r.id),
      ),
    );

  return rows.map((r) => {
    const mine = offered.filter((o) => o.technicianId === r.id);
    const categoryNames = Array.from(new Set(mine.map((o) => o.categoryName)));
    return {
      ...r,
      serviceIds: mine.map((o) => o.serviceId),
      categoryNames,
      createdAt: r.createdAt.toISOString(),
    };
  });
}

/** All users in the platform for Super Admin role & access management. */
export async function getAllUsersForAdmin(): Promise<AdminUserRow[]> {
  const rows = await db
    .select({
      id: users.id,
      fullName: users.fullName,
      email: users.email,
      phone: users.phone,
      role: users.role,
      isActive: users.isActive,
      hasClerk: sql<boolean>`${users.clerkId} is not null`,
      avatarUrl: users.avatarUrl,
      createdAt: users.createdAt,
    })
    .from(users)
    .orderBy(desc(users.createdAt));

  return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }));
}

export async function getUserCountsByRole(): Promise<Record<UserRole, number>> {
  const rows = await db
    .select({ role: users.role, count: sql<number>`count(*)`.mapWith(Number) })
    .from(users)
    .groupBy(users.role);
  const counts: Record<UserRole, number> = { CUSTOMER: 0, TECHNICIAN: 0, ADMIN: 0, SUPER_ADMIN: 0 };
  for (const r of rows) counts[r.role] = r.count;
  return counts;
}

export async function getTotalCompletedRevenue(): Promise<number> {
  const [row] = await db
    .select({
      total: sql<number>`coalesce(sum(coalesce(${bookings.finalPrice}, ${bookings.quotedPrice}, 0)), 0)`.mapWith(Number),
    })
    .from(bookings)
    .where(eq(bookings.status, "COMPLETED"));
  return row?.total ?? 0;
}
