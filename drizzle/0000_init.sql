CREATE TYPE "public"."booking_status" AS ENUM('PENDING', 'ACCEPTED', 'ON_THE_WAY', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'REJECTED');--> statement-breakpoint
CREATE TYPE "public"."currency" AS ENUM('IQD', 'USD');--> statement-breakpoint
CREATE TYPE "public"."day_of_week" AS ENUM('SATURDAY', 'SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY');--> statement-breakpoint
CREATE TYPE "public"."urgency_level" AS ENUM('NORMAL', 'EMERGENCY');--> statement-breakpoint
CREATE TYPE "public"."user_role" AS ENUM('CUSTOMER', 'TECHNICIAN', 'ADMIN');--> statement-breakpoint
CREATE SEQUENCE "public"."booking_code_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1001 CACHE 1;--> statement-breakpoint
CREATE TABLE "customer_addresses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"label" varchar(50) NOT NULL,
	"city" varchar(80) NOT NULL,
	"district_or_neighborhood" varchar(120) NOT NULL,
	"address_details" text NOT NULL,
	"latitude" double precision,
	"longitude" double precision,
	"is_default" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "customer_addresses_coordinates_chk" CHECK (("customer_addresses"."latitude" IS NULL) = ("customer_addresses"."longitude" IS NULL) AND ("customer_addresses"."latitude" IS NULL OR ("customer_addresses"."latitude" BETWEEN -90 AND 90 AND "customer_addresses"."longitude" BETWEEN -180 AND 180)))
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"full_name" varchar(120) NOT NULL,
	"email" varchar(255) NOT NULL,
	"phone" varchar(20) NOT NULL,
	"password_hash" text NOT NULL,
	"avatar_url" text,
	"role" "user_role" DEFAULT 'CUSTOMER' NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_phone_format_chk" CHECK ("users"."phone" ~ '^\+?[0-9]{7,15}$'),
	CONSTRAINT "users_email_format_chk" CHECK (position('@' in "users"."email") > 1),
	CONSTRAINT "users_full_name_not_blank_chk" CHECK (length(trim("users"."full_name")) > 0)
);
--> statement-breakpoint
CREATE TABLE "service_categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name_ku" varchar(80) NOT NULL,
	"slug" varchar(80) NOT NULL,
	"icon_name" varchar(50) NOT NULL,
	"description_ku" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "service_categories_slug_format_chk" CHECK ("service_categories"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);
--> statement-breakpoint
CREATE TABLE "services" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"category_id" uuid NOT NULL,
	"title_ku" varchar(150) NOT NULL,
	"description_ku" text,
	"estimated_price_min" numeric(12, 2) NOT NULL,
	"estimated_price_max" numeric(12, 2) NOT NULL,
	"currency" "currency" DEFAULT 'IQD' NOT NULL,
	"estimated_duration_minutes" integer NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "services_category_title_uq" UNIQUE("category_id","title_ku"),
	CONSTRAINT "services_price_min_chk" CHECK ("services"."estimated_price_min" >= 0),
	CONSTRAINT "services_price_range_chk" CHECK ("services"."estimated_price_max" >= "services"."estimated_price_min"),
	CONSTRAINT "services_duration_chk" CHECK ("services"."estimated_duration_minutes" > 0)
);
--> statement-breakpoint
CREATE TABLE "technician_profiles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"bio" text,
	"years_of_experience" integer DEFAULT 0 NOT NULL,
	"city" varchar(80) NOT NULL,
	"service_area" text[] DEFAULT '{}'::text[] NOT NULL,
	"base_visit_fee" numeric(12, 2) DEFAULT 0 NOT NULL,
	"currency" "currency" DEFAULT 'IQD' NOT NULL,
	"is_verified" boolean DEFAULT false NOT NULL,
	"is_available" boolean DEFAULT false NOT NULL,
	"average_rating" real DEFAULT 0 NOT NULL,
	"total_reviews" integer DEFAULT 0 NOT NULL,
	"completed_jobs_count" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "technician_profiles_experience_chk" CHECK ("technician_profiles"."years_of_experience" BETWEEN 0 AND 70),
	CONSTRAINT "technician_profiles_fee_chk" CHECK ("technician_profiles"."base_visit_fee" >= 0),
	CONSTRAINT "technician_profiles_rating_chk" CHECK ("technician_profiles"."average_rating" BETWEEN 0 AND 5),
	CONSTRAINT "technician_profiles_counts_chk" CHECK ("technician_profiles"."total_reviews" >= 0 AND "technician_profiles"."completed_jobs_count" >= 0)
);
--> statement-breakpoint
CREATE TABLE "technician_schedules" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"technician_id" uuid NOT NULL,
	"day_of_week" "day_of_week" NOT NULL,
	"start_time" time NOT NULL,
	"end_time" time NOT NULL,
	"is_working_day" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "technician_schedules_technician_day_uq" UNIQUE("technician_id","day_of_week"),
	CONSTRAINT "technician_schedules_time_range_chk" CHECK ("technician_schedules"."end_time" > "technician_schedules"."start_time")
);
--> statement-breakpoint
CREATE TABLE "technician_services" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"technician_id" uuid NOT NULL,
	"service_id" uuid NOT NULL,
	"custom_price" numeric(12, 2),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "technician_services_technician_service_uq" UNIQUE("technician_id","service_id"),
	CONSTRAINT "technician_services_custom_price_chk" CHECK ("technician_services"."custom_price" IS NULL OR "technician_services"."custom_price" >= 0)
);
--> statement-breakpoint
CREATE TABLE "booking_status_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"booking_id" uuid NOT NULL,
	"status" "booking_status" NOT NULL,
	"changed_by_user_id" uuid,
	"note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "bookings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"booking_code" varchar(20) DEFAULT ('REQ-' || nextval('booking_code_seq')) NOT NULL,
	"customer_id" uuid NOT NULL,
	"technician_id" uuid,
	"service_id" uuid NOT NULL,
	"address_id" uuid NOT NULL,
	"problem_description" text NOT NULL,
	"urgency_level" "urgency_level" DEFAULT 'NORMAL' NOT NULL,
	"scheduled_at" timestamp with time zone,
	"status" "booking_status" DEFAULT 'PENDING' NOT NULL,
	"quoted_price" numeric(12, 2),
	"final_price" numeric(12, 2),
	"currency" "currency" DEFAULT 'IQD' NOT NULL,
	"cancellation_reason" text,
	"completed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "bookings_description_length_chk" CHECK (length(trim("bookings"."problem_description")) >= 10),
	CONSTRAINT "bookings_quoted_price_chk" CHECK ("bookings"."quoted_price" IS NULL OR "bookings"."quoted_price" >= 0),
	CONSTRAINT "bookings_final_price_chk" CHECK ("bookings"."final_price" IS NULL OR "bookings"."final_price" >= 0),
	CONSTRAINT "bookings_completed_at_chk" CHECK (("bookings"."status" = 'COMPLETED') = ("bookings"."completed_at" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "notifications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"title_ku" varchar(150) NOT NULL,
	"message_ku" text NOT NULL,
	"link_url" text,
	"is_read" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "reviews" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"booking_id" uuid NOT NULL,
	"customer_id" uuid NOT NULL,
	"technician_id" uuid NOT NULL,
	"rating" smallint NOT NULL,
	"comment" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "reviews_rating_range_chk" CHECK ("reviews"."rating" BETWEEN 1 AND 5)
);
--> statement-breakpoint
ALTER TABLE "customer_addresses" ADD CONSTRAINT "customer_addresses_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "services" ADD CONSTRAINT "services_category_id_service_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."service_categories"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "technician_profiles" ADD CONSTRAINT "technician_profiles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "technician_schedules" ADD CONSTRAINT "technician_schedules_technician_id_technician_profiles_id_fk" FOREIGN KEY ("technician_id") REFERENCES "public"."technician_profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "technician_services" ADD CONSTRAINT "technician_services_technician_id_technician_profiles_id_fk" FOREIGN KEY ("technician_id") REFERENCES "public"."technician_profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "technician_services" ADD CONSTRAINT "technician_services_service_id_services_id_fk" FOREIGN KEY ("service_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "booking_status_logs" ADD CONSTRAINT "booking_status_logs_booking_id_bookings_id_fk" FOREIGN KEY ("booking_id") REFERENCES "public"."bookings"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "booking_status_logs" ADD CONSTRAINT "booking_status_logs_changed_by_user_id_users_id_fk" FOREIGN KEY ("changed_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_customer_id_users_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_technician_id_technician_profiles_id_fk" FOREIGN KEY ("technician_id") REFERENCES "public"."technician_profiles"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_service_id_services_id_fk" FOREIGN KEY ("service_id") REFERENCES "public"."services"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_address_id_customer_addresses_id_fk" FOREIGN KEY ("address_id") REFERENCES "public"."customer_addresses"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_booking_id_bookings_id_fk" FOREIGN KEY ("booking_id") REFERENCES "public"."bookings"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_customer_id_users_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_technician_id_technician_profiles_id_fk" FOREIGN KEY ("technician_id") REFERENCES "public"."technician_profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "customer_addresses_user_id_idx" ON "customer_addresses" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "customer_addresses_city_idx" ON "customer_addresses" USING btree ("city");--> statement-breakpoint
CREATE UNIQUE INDEX "customer_addresses_one_default_per_user_uq" ON "customer_addresses" USING btree ("user_id") WHERE "customer_addresses"."is_default" = true;--> statement-breakpoint
CREATE UNIQUE INDEX "users_email_lower_uq" ON "users" USING btree (lower("email"));--> statement-breakpoint
CREATE UNIQUE INDEX "users_phone_uq" ON "users" USING btree ("phone");--> statement-breakpoint
CREATE INDEX "users_role_idx" ON "users" USING btree ("role");--> statement-breakpoint
CREATE INDEX "users_is_active_idx" ON "users" USING btree ("is_active");--> statement-breakpoint
CREATE UNIQUE INDEX "service_categories_slug_uq" ON "service_categories" USING btree ("slug");--> statement-breakpoint
CREATE UNIQUE INDEX "service_categories_name_ku_uq" ON "service_categories" USING btree ("name_ku");--> statement-breakpoint
CREATE INDEX "service_categories_is_active_idx" ON "service_categories" USING btree ("is_active","sort_order");--> statement-breakpoint
CREATE INDEX "services_category_id_idx" ON "services" USING btree ("category_id");--> statement-breakpoint
CREATE INDEX "services_is_active_idx" ON "services" USING btree ("is_active");--> statement-breakpoint
CREATE UNIQUE INDEX "technician_profiles_user_id_uq" ON "technician_profiles" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "technician_profiles_city_idx" ON "technician_profiles" USING btree ("city");--> statement-breakpoint
CREATE INDEX "technician_profiles_is_available_idx" ON "technician_profiles" USING btree ("is_available");--> statement-breakpoint
CREATE INDEX "technician_profiles_is_verified_idx" ON "technician_profiles" USING btree ("is_verified");--> statement-breakpoint
CREATE INDEX "technician_profiles_dispatch_idx" ON "technician_profiles" USING btree ("city","average_rating" DESC NULLS LAST) WHERE "technician_profiles"."is_verified" = true AND "technician_profiles"."is_available" = true;--> statement-breakpoint
CREATE INDEX "technician_profiles_service_area_gin_idx" ON "technician_profiles" USING gin ("service_area");--> statement-breakpoint
CREATE INDEX "technician_services_service_id_idx" ON "technician_services" USING btree ("service_id");--> statement-breakpoint
CREATE INDEX "booking_status_logs_booking_created_idx" ON "booking_status_logs" USING btree ("booking_id","created_at");--> statement-breakpoint
CREATE INDEX "booking_status_logs_changed_by_idx" ON "booking_status_logs" USING btree ("changed_by_user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "bookings_booking_code_uq" ON "bookings" USING btree ("booking_code");--> statement-breakpoint
CREATE INDEX "bookings_status_idx" ON "bookings" USING btree ("status");--> statement-breakpoint
CREATE INDEX "bookings_customer_created_idx" ON "bookings" USING btree ("customer_id","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "bookings_technician_status_idx" ON "bookings" USING btree ("technician_id","status");--> statement-breakpoint
CREATE INDEX "bookings_service_id_idx" ON "bookings" USING btree ("service_id");--> statement-breakpoint
CREATE INDEX "bookings_address_id_idx" ON "bookings" USING btree ("address_id");--> statement-breakpoint
CREATE INDEX "bookings_created_at_idx" ON "bookings" USING btree ("created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "bookings_open_queue_idx" ON "bookings" USING btree ("urgency_level","created_at") WHERE "bookings"."status" = 'PENDING' AND "bookings"."technician_id" IS NULL;--> statement-breakpoint
CREATE INDEX "notifications_user_created_idx" ON "notifications" USING btree ("user_id","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "notifications_user_unread_idx" ON "notifications" USING btree ("user_id") WHERE "notifications"."is_read" = false;--> statement-breakpoint
CREATE UNIQUE INDEX "reviews_booking_id_uq" ON "reviews" USING btree ("booking_id");--> statement-breakpoint
CREATE INDEX "reviews_technician_created_idx" ON "reviews" USING btree ("technician_id","created_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "reviews_customer_id_idx" ON "reviews" USING btree ("customer_id");