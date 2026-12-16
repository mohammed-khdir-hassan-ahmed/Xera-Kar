import { relations } from "drizzle-orm";
import { bookings, bookingStatusLogs, notifications, reviews } from "./bookings";
import { serviceCategories, services } from "./catalog";
import { technicianProfiles, technicianSchedules, technicianServices } from "./technicians";
import { customerAddresses, users } from "./users";

/**
 * Relations power Drizzle's relational query API, e.g.
 *   db.query.bookings.findMany({ with: { service: true, technician: { with: { user: true } } } })
 * They don't change the SQL schema (foreign keys are defined on the tables).
 */

export const usersRelations = relations(users, ({ one, many }) => ({
  technicianProfile: one(technicianProfiles, {
    fields: [users.id],
    references: [technicianProfiles.userId],
  }),
  addresses: many(customerAddresses),
  bookings: many(bookings),
  reviews: many(reviews),
  notifications: many(notifications),
  statusChanges: many(bookingStatusLogs),
}));

export const customerAddressesRelations = relations(customerAddresses, ({ one, many }) => ({
  user: one(users, { fields: [customerAddresses.userId], references: [users.id] }),
  bookings: many(bookings),
}));

export const technicianProfilesRelations = relations(technicianProfiles, ({ one, many }) => ({
  user: one(users, { fields: [technicianProfiles.userId], references: [users.id] }),
  services: many(technicianServices),
  schedules: many(technicianSchedules),
  bookings: many(bookings),
  reviews: many(reviews),
}));

export const serviceCategoriesRelations = relations(serviceCategories, ({ many }) => ({
  services: many(services),
}));

export const servicesRelations = relations(services, ({ one, many }) => ({
  category: one(serviceCategories, { fields: [services.categoryId], references: [serviceCategories.id] }),
  technicians: many(technicianServices),
  bookings: many(bookings),
}));

export const technicianServicesRelations = relations(technicianServices, ({ one }) => ({
  technician: one(technicianProfiles, {
    fields: [technicianServices.technicianId],
    references: [technicianProfiles.id],
  }),
  service: one(services, { fields: [technicianServices.serviceId], references: [services.id] }),
}));

export const technicianSchedulesRelations = relations(technicianSchedules, ({ one }) => ({
  technician: one(technicianProfiles, {
    fields: [technicianSchedules.technicianId],
    references: [technicianProfiles.id],
  }),
}));

export const bookingsRelations = relations(bookings, ({ one, many }) => ({
  customer: one(users, { fields: [bookings.customerId], references: [users.id] }),
  technician: one(technicianProfiles, { fields: [bookings.technicianId], references: [technicianProfiles.id] }),
  service: one(services, { fields: [bookings.serviceId], references: [services.id] }),
  address: one(customerAddresses, { fields: [bookings.addressId], references: [customerAddresses.id] }),
  statusLogs: many(bookingStatusLogs),
  review: one(reviews, { fields: [bookings.id], references: [reviews.bookingId] }),
}));

export const bookingStatusLogsRelations = relations(bookingStatusLogs, ({ one }) => ({
  booking: one(bookings, { fields: [bookingStatusLogs.bookingId], references: [bookings.id] }),
  changedBy: one(users, { fields: [bookingStatusLogs.changedByUserId], references: [users.id] }),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  booking: one(bookings, { fields: [reviews.bookingId], references: [bookings.id] }),
  customer: one(users, { fields: [reviews.customerId], references: [users.id] }),
  technician: one(technicianProfiles, { fields: [reviews.technicianId], references: [technicianProfiles.id] }),
}));

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, { fields: [notifications.userId], references: [users.id] }),
}));
