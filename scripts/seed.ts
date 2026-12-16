/**
 * Seeds the database with Kurdish sample data for local testing.
 *
 *   pnpm db:seed            # only runs on an empty database
 *   pnpm db:seed --reset    # wipes ALL rows in these tables first (dev only!)
 *
 * All inserts run in one `db.batch()` call, which Neon executes as a single
 * transaction: either every row is inserted or none are.
 */
import { loadEnvConfig } from "@next/env";
import { neon } from "@neondatabase/serverless";
import { count, sql } from "drizzle-orm";
import type { BatchItem } from "drizzle-orm/batch";
import { drizzle } from "drizzle-orm/neon-http";
import { hashPassword } from "../lib/auth/password";
import * as schema from "../lib/db/schema";
import { SEED_ACCOUNTS, SEED_PASSWORD, buildSeedQueries } from "./seed-data";

loadEnvConfig(process.cwd());

const reset = process.argv.includes("--reset");

async function main() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Refusing to seed with NODE_ENV=production.");
  }
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set.");

  const db = drizzle({ client: neon(url), schema });

  const [{ value: existingUsers }] = await db.select({ value: count() }).from(schema.users);
  if (existingUsers > 0 && !reset) {
    console.log(`ℹ️  Database already has ${existingUsers} user(s). Nothing seeded.`);
    console.log("   Run `pnpm db:seed --reset` to wipe these tables and seed again (dev only).");
    return;
  }

  const queries: BatchItem<"pg">[] = [];
  if (reset) {
    queries.push(
      db.execute(sql`
        TRUNCATE TABLE notifications, reviews, booking_status_logs, bookings,
          technician_schedules, technician_services, services, service_categories,
          technician_profiles, customer_addresses, users
        RESTART IDENTITY CASCADE`),
      // The booking-code sequence isn't owned by a column, so reset it explicitly.
      db.execute(sql`ALTER SEQUENCE booking_code_seq RESTART WITH 1001`),
    );
  }
  queries.push(...(buildSeedQueries(db, await hashPassword(SEED_PASSWORD)) as BatchItem<"pg">[]));

  await db.batch(queries as [BatchItem<"pg">, ...BatchItem<"pg">[]]);

  const codes = await db
    .select({ code: schema.bookings.bookingCode, status: schema.bookings.status })
    .from(schema.bookings);

  console.log("✅ Seed complete.");
  console.table(SEED_ACCOUNTS);
  console.table(codes);
}

main().catch((error) => {
  console.error("❌ Seed failed:", error);
  process.exit(1);
});
