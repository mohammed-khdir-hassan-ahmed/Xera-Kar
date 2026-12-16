import { eq, sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { technicianProfiles } from "./schema";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyPgDatabase = PgDatabase<PgQueryResultHKT, any>;

/**
 * Builds the UPDATE that recomputes a technician's denormalised stats
 * (average_rating, total_reviews, completed_jobs_count) from the source tables.
 * Returned un-awaited so it can be placed inside `db.batch([...])`.
 */
export function technicianStatsUpdate(db: AnyPgDatabase, technicianId: string) {
  return db
    .update(technicianProfiles)
    .set({
      averageRating: sql`COALESCE((SELECT ROUND(AVG(r.rating)::numeric, 2) FROM reviews r WHERE r.technician_id = ${technicianId}), 0)`,
      totalReviews: sql`(SELECT COUNT(*) FROM reviews r WHERE r.technician_id = ${technicianId})`,
      completedJobsCount: sql`(SELECT COUNT(*) FROM bookings b WHERE b.technician_id = ${technicianId} AND b.status = 'COMPLETED')`,
    })
    .where(eq(technicianProfiles.id, technicianId));
}

/** Call after inserting a review or completing a booking. */
export async function refreshTechnicianStats(db: AnyPgDatabase, technicianId: string) {
  await technicianStatsUpdate(db, technicianId);
}
