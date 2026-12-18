/**
 * Database schema (Drizzle ORM + Neon PostgreSQL).
 *
 *   users ─┬─< customer_addresses
 *          ├── technician_profiles ─┬─< technician_services >── services >── service_categories
 *          │                        └─< technician_schedules
 *          ├─< bookings >── services / customer_addresses / technician_profiles
 *          │      ├─< booking_status_logs
 *          │      └── reviews (1:1)
 *          └─< notifications
 */

export * from "./enums";
export * from "./users";
export * from "./catalog";
export * from "./technicians";
export * from "./bookings";
export * from "./auth";
export * from "./relations";

import type { bookings, bookingStatusLogs, notifications, reviews } from "./bookings";
import type { promoBanners, serviceCategories, services } from "./catalog";
import type { technicianProfiles, technicianSchedules, technicianServices } from "./technicians";
import type { customerAddresses, users } from "./users";

/* Row types (select) and insert types for every table */
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type CustomerAddress = typeof customerAddresses.$inferSelect;
export type NewCustomerAddress = typeof customerAddresses.$inferInsert;
export type TechnicianProfile = typeof technicianProfiles.$inferSelect;
export type NewTechnicianProfile = typeof technicianProfiles.$inferInsert;
export type ServiceCategory = typeof serviceCategories.$inferSelect;
export type NewServiceCategory = typeof serviceCategories.$inferInsert;
export type Service = typeof services.$inferSelect;
export type NewService = typeof services.$inferInsert;
export type TechnicianService = typeof technicianServices.$inferSelect;
export type NewTechnicianService = typeof technicianServices.$inferInsert;
export type TechnicianSchedule = typeof technicianSchedules.$inferSelect;
export type NewTechnicianSchedule = typeof technicianSchedules.$inferInsert;
export type Booking = typeof bookings.$inferSelect;
export type NewBooking = typeof bookings.$inferInsert;
export type BookingStatusLog = typeof bookingStatusLogs.$inferSelect;
export type NewBookingStatusLog = typeof bookingStatusLogs.$inferInsert;
export type Review = typeof reviews.$inferSelect;
export type NewReview = typeof reviews.$inferInsert;
export type Notification = typeof notifications.$inferSelect;
export type NewNotification = typeof notifications.$inferInsert;
export type PromoBanner = typeof promoBanners.$inferSelect;
export type NewPromoBanner = typeof promoBanners.$inferInsert;
