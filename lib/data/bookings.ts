import "server-only";

import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { bookings, customerAddresses, notifications } from "@/lib/db/schema";
import type { AddressView, BookingStatus, BookingView, NotificationView } from "@/lib/types";

/* ------------------------------------------------------------------ */
/* Bookings (always fresh — never cached)                              */
/* ------------------------------------------------------------------ */

const bookingWith = {
  service: {
    columns: { id: true, titleKu: true },
    with: { category: { columns: { slug: true, nameKu: true, iconName: true } } },
  },
  address: { columns: { label: true, city: true, districtOrNeighborhood: true, addressDetails: true } },
  customer: { columns: { id: true, fullName: true, phone: true, avatarUrl: true } },
  technician: {
    columns: { id: true },
    with: { user: { columns: { fullName: true, phone: true, avatarUrl: true } } },
  },
  review: { columns: { rating: true, comment: true } },
} as const;

type BookingRow = NonNullable<Awaited<ReturnType<typeof findBookingRow>>>;

function findBookingRow(id: string) {
  return db.query.bookings.findFirst({ where: eq(bookings.id, id), with: bookingWith });
}

export async function getBookingById(id: string): Promise<BookingView | null> {
  const row = await findBookingRow(id);
  return row ? toView(row) : null;
}

function toView(b: BookingRow): BookingView {
  return {
    id: b.id,
    bookingCode: b.bookingCode,
    status: b.status,
    urgencyLevel: b.urgencyLevel,
    scheduledAt: b.scheduledAt?.toISOString() ?? null,
    createdAt: b.createdAt.toISOString(),
    completedAt: b.completedAt?.toISOString() ?? null,
    problemDescription: b.problemDescription,
    problemImageUrl: b.problemImageUrl ?? null,
    quotedPrice: b.quotedPrice,
    finalPrice: b.finalPrice,
    currency: b.currency,
    cancellationReason: b.cancellationReason,
    service: { id: b.service.id, titleKu: b.service.titleKu, category: b.service.category },
    address: b.address,
    customer: b.customer,
    technician: b.technician
      ? {
          id: b.technician.id,
          fullName: b.technician.user.fullName,
          phone: b.technician.user.phone,
          avatarUrl: b.technician.user.avatarUrl,
        }
      : null,
    review: b.review ?? null,
  };
}

export async function getBookingsForCustomer(customerId: string): Promise<BookingView[]> {
  const rows = await db.query.bookings.findMany({
    where: eq(bookings.customerId, customerId),
    with: bookingWith,
    orderBy: [desc(bookings.createdAt)],
  });
  return rows.map(toView);
}

export async function getBookingsForTechnician(technicianId: string): Promise<BookingView[]> {
  const rows = await db.query.bookings.findMany({
    where: eq(bookings.technicianId, technicianId),
    with: bookingWith,
    orderBy: [desc(bookings.createdAt)],
  });
  return rows.map(toView);
}

/**
 * Open requests (no technician yet) that this technician can claim:
 * same city as the technician, and a service the technician offers.
 */
export async function getOpenBookingsForTechnician(technicianId: string, city: string): Promise<BookingView[]> {
  const rows = await db.query.bookings.findMany({
    where: (b, { and, eq, isNull }) =>
      and(
        eq(b.status, "PENDING"),
        isNull(b.technicianId),
        sql`${b.addressId} in (select id from customer_addresses where city = ${city})`,
        sql`${b.serviceId} in (select service_id from technician_services where technician_id = ${technicianId})`,
      ),
    with: bookingWith,
    orderBy: (b, { asc, desc }) => [desc(b.urgencyLevel), asc(b.createdAt)],
    limit: 30,
  });
  return rows.map(toView);
}

export async function getPublicOpenJobs(filters?: { city?: string; urgency?: "NORMAL" | "EMERGENCY" }): Promise<BookingView[]> {
  const rows = await db.query.bookings.findMany({
    where: filters?.urgency
      ? and(eq(bookings.status, "PENDING"), eq(bookings.urgencyLevel, filters.urgency))
      : eq(bookings.status, "PENDING"),
    with: bookingWith,
    orderBy: [desc(bookings.createdAt)],
    limit: 60,
  });
  const views = rows.map(toView);
  if (filters?.city) {
    return views.filter((v) => v.address.city === filters.city);
  }
  return views;
}

export async function getRecentBookings(limit = 20): Promise<BookingView[]> {
  const rows = await db.query.bookings.findMany({
    with: bookingWith,
    orderBy: [desc(bookings.createdAt)],
    limit,
  });
  return rows.map(toView);
}

export async function getBookingCountsByStatus(): Promise<Record<BookingStatus, number>> {
  const rows = await db
    .select({ status: bookings.status, count: sql<number>`count(*)`.mapWith(Number) })
    .from(bookings)
    .groupBy(bookings.status);
  const counts = {
    PENDING: 0,
    ACCEPTED: 0,
    ON_THE_WAY: 0,
    IN_PROGRESS: 0,
    COMPLETED: 0,
    CANCELLED: 0,
    REJECTED: 0,
  } satisfies Record<BookingStatus, number>;
  for (const r of rows) counts[r.status] = r.count;
  return counts;
}

/* ------------------------------------------------------------------ */
/* Addresses                                                           */
/* ------------------------------------------------------------------ */

export async function getAddressesForUser(userId: string): Promise<AddressView[]> {
  return db
    .select({
      id: customerAddresses.id,
      label: customerAddresses.label,
      city: customerAddresses.city,
      districtOrNeighborhood: customerAddresses.districtOrNeighborhood,
      addressDetails: customerAddresses.addressDetails,
      isDefault: customerAddresses.isDefault,
    })
    .from(customerAddresses)
    .where(eq(customerAddresses.userId, userId))
    .orderBy(desc(customerAddresses.isDefault), desc(customerAddresses.createdAt));
}

/* ------------------------------------------------------------------ */
/* Notifications                                                       */
/* ------------------------------------------------------------------ */

export async function getNotifications(userId: string, limit = 20): Promise<NotificationView[]> {
  const rows = await db
    .select()
    .from(notifications)
    .where(eq(notifications.userId, userId))
    .orderBy(desc(notifications.createdAt))
    .limit(limit);
  return rows.map((n) => ({
    id: n.id,
    titleKu: n.titleKu,
    messageKu: n.messageKu,
    linkUrl: n.linkUrl,
    isRead: n.isRead,
    createdAt: n.createdAt.toISOString(),
  }));
}

export async function getUnreadNotificationCount(userId: string): Promise<number> {
  const [row] = await db
    .select({ count: sql<number>`count(*)`.mapWith(Number) })
    .from(notifications)
    .where(and(eq(notifications.userId, userId), eq(notifications.isRead, false)));
  return row?.count ?? 0;
}
