import "server-only";

import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { technicianProfiles, users } from "@/lib/db/schema";
import type { UserRole } from "@/lib/types";

export interface AdminTechnicianRow {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  isVerified: boolean;
  isAvailable: boolean;
  averageRating: number;
  completedJobsCount: number;
  createdAt: string;
}

/** All technicians (verified or not), newest first — unverified ones on top. */
export async function getAllTechniciansForAdmin(): Promise<AdminTechnicianRow[]> {
  const rows = await db
    .select({
      id: technicianProfiles.id,
      fullName: users.fullName,
      email: users.email,
      phone: users.phone,
      city: technicianProfiles.city,
      isVerified: technicianProfiles.isVerified,
      isAvailable: technicianProfiles.isAvailable,
      averageRating: technicianProfiles.averageRating,
      completedJobsCount: technicianProfiles.completedJobsCount,
      createdAt: technicianProfiles.createdAt,
    })
    .from(technicianProfiles)
    .innerJoin(users, eq(users.id, technicianProfiles.userId))
    .orderBy(technicianProfiles.isVerified, desc(technicianProfiles.createdAt));
  return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }));
}

export async function getUserCountsByRole(): Promise<Record<UserRole, number>> {
  const rows = await db
    .select({ role: users.role, count: sql<number>`count(*)`.mapWith(Number) })
    .from(users)
    .groupBy(users.role);
  const counts: Record<UserRole, number> = { CUSTOMER: 0, TECHNICIAN: 0, ADMIN: 0 };
  for (const r of rows) counts[r.role] = r.count;
  return counts;
}
