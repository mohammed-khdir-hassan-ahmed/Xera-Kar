ALTER TABLE "users" ADD COLUMN "clerk_id" varchar(64);--> statement-breakpoint
CREATE UNIQUE INDEX "users_clerk_id_uq" ON "users" USING btree ("clerk_id") WHERE "users"."clerk_id" IS NOT NULL;