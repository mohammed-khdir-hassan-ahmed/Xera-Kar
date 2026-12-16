import "server-only";

import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set. Add it to your .env file.");
}

/** Raw Neon SQL client (tagged template): await sql`SELECT 1` */
export const sql = neon(process.env.DATABASE_URL);

/**
 * Drizzle client over Neon's HTTP driver (ideal for serverless / Next.js).
 *
 *   import { db } from "@/lib/db";
 *   import { bookings } from "@/lib/db/schema";
 *   const rows = await db.select().from(bookings).where(eq(bookings.customerId, userId));
 *   const full = await db.query.bookings.findFirst({ with: { service: true, address: true } });
 *
 * Note: the HTTP driver has no interactive transactions — use `db.batch([...])`
 * for several writes that must succeed or fail together.
 */
export const db = drizzle({ client: sql, schema });

export type Database = typeof db;
export { schema };
