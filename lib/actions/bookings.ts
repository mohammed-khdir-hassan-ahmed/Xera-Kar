"use server";

import { randomUUID } from "node:crypto";
import { and, eq, isNull, sql, type SQL } from "drizzle-orm";
import type { BatchItem } from "drizzle-orm/batch";
import { refresh, updateTag } from "next/cache";
import { getCurrentUser } from "@/lib/auth/session";
import { CACHE_TAGS, CUSTOMER_TRANSITIONS, STATUS_META, TECHNICIAN_TRANSITIONS } from "@/lib/constants";
import { db } from "@/lib/db";
import {
  bookings,
  bookingStatusLogs,
  customerAddresses,
  notifications,
  reviews,
  services,
  technicianProfiles,
  technicianServices,
  users,
} from "@/lib/db/schema";
import { technicianStatsUpdate } from "@/lib/db/stats";
import { localToDate } from "@/lib/format";
import type { ActionResult, ActionState, BookingStatus } from "@/lib/types";
import {
  bookingSchema,
  formValues,
  NEW_ADDRESS,
  parseFormData,
  reviewSchema,
  statusUpdateSchema,
} from "@/lib/validations";

type Batch = [BatchItem<"pg">, ...BatchItem<"pg">[]];

/* ------------------------------------------------------------------ */
/* Create booking                                                      */
/* ------------------------------------------------------------------ */

export interface BookingState extends ActionState {
  bookingCode?: string;
}

export async function createBookingAction(_prev: BookingState, formData: FormData): Promise<BookingState> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "تکایە سەرەتا بچۆ ژوورەوە" };
  if (user.role !== "CUSTOMER") return { ok: false, message: "تەنها هەژماری کڕیار دەتوانێت داواکاری بنێرێت" };

  const parsed = parseFormData(bookingSchema, formData);
  if (!parsed.success) return parsed.state;
  const data = parsed.data;
  const values = formValues(formData);
  const fail = (message: string, fieldErrors?: Record<string, string>): BookingState => ({
    ok: false,
    message,
    fieldErrors,
    values,
  });

  // Service must exist and be active.
  const [service] = await db
    .select({ id: services.id, titleKu: services.titleKu })
    .from(services)
    .where(and(eq(services.id, data.serviceId), eq(services.isActive, true)))
    .limit(1);
  if (!service) return fail("ئەم خزمەتگوزارییە بەردەست نییە", { serviceId: "خزمەتگوزارییەکی تر هەڵبژێرە" });

  // Optional specific technician: must be verified and offer this service.
  let technician: { id: string; userId: string; customPrice: number | null } | null = null;
  if (data.technicianId) {
    const [row] = await db
      .select({ id: technicianProfiles.id, userId: technicianProfiles.userId, customPrice: technicianServices.customPrice })
      .from(technicianProfiles)
      .innerJoin(
        technicianServices,
        and(eq(technicianServices.technicianId, technicianProfiles.id), eq(technicianServices.serviceId, service.id)),
      )
      .where(and(eq(technicianProfiles.id, data.technicianId), eq(technicianProfiles.isVerified, true)))
      .limit(1);
    if (!row) return fail("ئەم تەکنیکارە ئەم خزمەتگوزارییە پێشکەش ناکات", { serviceId: "خزمەتگوزارییەکی تر هەڵبژێرە" });
    technician = row;
  }

  // Address: an existing one owned by this customer, or a new one.
  const queries: BatchItem<"pg">[] = [];
  let addressId: string;
  let city: string;
  if (data.addressId === NEW_ADDRESS) {
    addressId = randomUUID();
    city = data.city!;
    const [{ count }] = await db
      .select({ count: sql<number>`count(*)`.mapWith(Number) })
      .from(customerAddresses)
      .where(eq(customerAddresses.userId, user.id));
    queries.push(
      db.insert(customerAddresses).values({
        id: addressId,
        userId: user.id,
        label: data.addressLabel ?? "ماڵ",
        city,
        districtOrNeighborhood: data.district!,
        addressDetails: data.addressDetails!,
        isDefault: count === 0,
      }),
    );
  } else {
    const [address] = await db
      .select({ id: customerAddresses.id, city: customerAddresses.city })
      .from(customerAddresses)
      .where(and(eq(customerAddresses.id, data.addressId), eq(customerAddresses.userId, user.id)))
      .limit(1);
    if (!address) return fail("ناونیشانەکە نەدۆزرایەوە", { addressId: "ناونیشانێک هەڵبژێرە" });
    addressId = address.id;
    city = address.city;
  }

  let scheduledAt: Date | null = null;
  if (data.urgencyLevel === "NORMAL") {
    scheduledAt = localToDate(data.scheduledDate!, data.scheduledTime!);
    if (Number.isNaN(scheduledAt.getTime()) || scheduledAt.getTime() < Date.now() - 5 * 60_000) {
      return fail("کاتی سەردان دەبێت لە داهاتوودا بێت", { scheduledDate: "بەروار و کاتێکی داهاتوو هەڵبژێرە" });
    }
  }

  // Who should be notified about the new request?
  let notifyTechUserIds: string[];
  if (technician) {
    notifyTechUserIds = [technician.userId];
  } else {
    const availableTechs = await db
      .select({ userId: technicianProfiles.userId })
      .from(technicianProfiles)
      .innerJoin(technicianServices, eq(technicianServices.technicianId, technicianProfiles.id))
      .innerJoin(users, eq(users.id, technicianProfiles.userId))
      .where(
        and(
          eq(technicianServices.serviceId, service.id),
          eq(technicianProfiles.city, city),
          eq(technicianProfiles.isVerified, true),
          eq(technicianProfiles.isAvailable, true),
          eq(users.isActive, true),
        ),
      )
      .limit(25);

    if (availableTechs.length > 0) {
      notifyTechUserIds = availableTechs.map((r) => r.userId);
    } else {
      // Fallback: notify verified technicians in that city even if marked busy, so no request is missed.
      const anyCityTechs = await db
        .select({ userId: technicianProfiles.userId })
        .from(technicianProfiles)
        .innerJoin(technicianServices, eq(technicianServices.technicianId, technicianProfiles.id))
        .innerJoin(users, eq(users.id, technicianProfiles.userId))
        .where(
          and(
            eq(technicianServices.serviceId, service.id),
            eq(technicianProfiles.city, city),
            eq(technicianProfiles.isVerified, true),
            eq(users.isActive, true),
          ),
        )
        .limit(25);
      notifyTechUserIds = anyCityTechs.map((r) => r.userId);
    }
  }

  // Also notify Super Admins about new incoming bookings so they can monitor & dispatch.
  const adminRows = await db
    .select({ id: users.id })
    .from(users)
    .where(and(eq(users.role, "ADMIN"), eq(users.isActive, true)));

  const bookingId = randomUUID();
  queries.push(
    db
      .insert(bookings)
      .values({
        id: bookingId,
        customerId: user.id,
        technicianId: technician?.id ?? null,
        serviceId: service.id,
        addressId,
        problemDescription: data.problemDescription,
        urgencyLevel: data.urgencyLevel,
        scheduledAt,
        quotedPrice: technician?.customPrice ?? null,
      })
      .returning({ bookingCode: bookings.bookingCode }),
    db.insert(bookingStatusLogs).values({ bookingId, status: "PENDING", changedByUserId: user.id, note: "داواکاری نێردرا" }),
  );

  const emergency = data.urgencyLevel === "EMERGENCY";
  const notifRows = [
    ...notifyTechUserIds.map((userId) => ({
      userId,
      titleKu: emergency ? "داواکاریی فریاگوزاریی نوێ" : "داواکاریی نوێ بۆ تۆ",
      messageKu: `${user.fullName} داوای «${service.titleKu}»ی کردووە لە ${city}.`,
      linkUrl: "/dashboard/technician",
    })),
    ...adminRows
      .filter((a) => !notifyTechUserIds.includes(a.id))
      .map((a) => ({
        userId: a.id,
        titleKu: emergency ? "داواکاریی فریاگوزاریی نوێ لە سیستەم" : "داواکارییەکی نوێ تۆمار کرا",
        messageKu: `${user.fullName} داوای «${service.titleKu}»ی کرد لە ${city}.`,
        linkUrl: "/dashboard/admin",
      })),
  ];

  if (notifRows.length > 0) {
    queries.push(db.insert(notifications).values(notifRows));
  }

  const results = (await db.batch(queries as Batch)) as unknown[];
  const inserted = results[data.addressId === NEW_ADDRESS ? 1 : 0] as { bookingCode: string }[];

  refresh();
  return { ok: true, message: "داواکارییەکەت بە سەرکەوتوویی نێردرا", bookingCode: inserted[0]?.bookingCode };
}

/* ------------------------------------------------------------------ */
/* Status changes                                                      */
/* ------------------------------------------------------------------ */

export async function updateBookingStatusAction(input: {
  bookingId: string;
  nextStatus: BookingStatus;
  finalPrice?: number;
  reason?: string;
}): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "تکایە سەرەتا بچۆ ژوورەوە" };

  const parsed = statusUpdateSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "داواکارییەکە نادروستە" };
  const { bookingId, nextStatus, finalPrice, reason } = parsed.data;

  const [booking] = await db
    .select({
      id: bookings.id,
      code: bookings.bookingCode,
      status: bookings.status,
      customerId: bookings.customerId,
      technicianId: bookings.technicianId,
      serviceId: bookings.serviceId,
      quotedPrice: bookings.quotedPrice,
      technicianUserId: technicianProfiles.userId,
    })
    .from(bookings)
    .leftJoin(technicianProfiles, eq(technicianProfiles.id, bookings.technicianId))
    .where(eq(bookings.id, bookingId))
    .limit(1);
  if (!booking) return { ok: false, message: "داواکارییەکە نەدۆزرایەوە" };

  const patch: Partial<typeof bookings.$inferInsert> = { status: nextStatus };
  const guards: SQL[] = [eq(bookings.id, booking.id), eq(bookings.status, booking.status)];
  let notifyUserId: string | null = null;
  let actingProfileId: string | null = null;

  if (user.role === "CUSTOMER" && booking.customerId === user.id) {
    if (!CUSTOMER_TRANSITIONS[booking.status]?.includes(nextStatus)) {
      return { ok: false, message: "ئەم گۆڕانکارییە ڕێگەپێدراو نییە" };
    }
    patch.cancellationReason = reason || "لەلایەن کڕیارەوە هەڵوەشێنرایەوە";
    notifyUserId = booking.technicianUserId;
  } else if (user.role === "TECHNICIAN") {
    const [profile] = await db
      .select({ id: technicianProfiles.id, isVerified: technicianProfiles.isVerified })
      .from(technicianProfiles)
      .where(eq(technicianProfiles.userId, user.id))
      .limit(1);
    if (!profile) return { ok: false, message: "پرۆفایلی تەکنیکار نەدۆزرایەوە" };
    actingProfileId = profile.id;

    const claiming = booking.technicianId === null && booking.status === "PENDING" && nextStatus === "ACCEPTED";
    if (claiming) {
      if (!profile.isVerified) return { ok: false, message: "هەژمارەکەت هێشتا پشتڕاست نەکراوەتەوە" };
      const [offers] = await db
        .select({ id: technicianServices.id })
        .from(technicianServices)
        .where(and(eq(technicianServices.technicianId, profile.id), eq(technicianServices.serviceId, booking.serviceId)))
        .limit(1);
      if (!offers) return { ok: false, message: "تۆ ئەم خزمەتگوزارییە پێشکەش ناکەیت" };
      patch.technicianId = profile.id;
      guards.push(isNull(bookings.technicianId));
    } else {
      if (booking.technicianId !== profile.id) return { ok: false, message: "ئەم داواکارییە هی تۆ نییە" };
      if (!TECHNICIAN_TRANSITIONS[booking.status]?.includes(nextStatus)) {
        return { ok: false, message: "ئەم گۆڕانکارییە ڕێگەپێدراو نییە" };
      }
      guards.push(eq(bookings.technicianId, profile.id));
    }

    if (nextStatus === "REJECTED") patch.cancellationReason = reason || "لەلایەن تەکنیکارەوە ڕەتکرایەوە";
    if (nextStatus === "COMPLETED") {
      patch.completedAt = new Date();
      patch.finalPrice = finalPrice ?? booking.quotedPrice ?? null;
    }
    notifyUserId = booking.customerId;
  } else {
    return { ok: false, message: "دەسەڵاتی ئەم کارەت نییە" };
  }

  // Conditional update: fails cleanly if someone else changed the booking first.
  const updated = await db
    .update(bookings)
    .set(patch)
    .where(and(...guards))
    .returning({ id: bookings.id });
  if (updated.length === 0) {
    refresh();
    return { ok: false, message: "دۆخی ئەم داواکارییە گۆڕاوە، لاپەڕەکە نوێ کرایەوە" };
  }

  const label = STATUS_META[nextStatus].label;
  const followUps: BatchItem<"pg">[] = [
    db.insert(bookingStatusLogs).values({
      bookingId: booking.id,
      status: nextStatus,
      changedByUserId: user.id,
      note: patch.cancellationReason ?? null,
    }),
  ];
  if (notifyUserId) {
    followUps.push(
      db.insert(notifications).values({
        userId: notifyUserId,
        titleKu: `داواکاری ${booking.code}: ${label}`,
        messageKu:
          user.role === "TECHNICIAN"
            ? `${user.fullName} دۆخی داواکارییەکەی گۆڕی بۆ «${label}».`
            : `${user.fullName} داواکارییەکەی هەڵوەشاندەوە.`,
        linkUrl: user.role === "TECHNICIAN" ? "/dashboard/customer" : "/dashboard/technician",
      }),
    );
  }
  if (nextStatus === "COMPLETED" && actingProfileId) followUps.push(technicianStatsUpdate(db, actingProfileId));
  await db.batch(followUps as Batch);

  if (nextStatus === "COMPLETED") {
    updateTag(CACHE_TAGS.technicians);
    updateTag(CACHE_TAGS.stats);
  } else {
    refresh();
  }
  return { ok: true, message: `دۆخی داواکاری ${booking.code} گۆڕدرا بۆ «${label}»` };
}

/* ------------------------------------------------------------------ */
/* Reviews                                                             */
/* ------------------------------------------------------------------ */

export async function createReviewAction(input: { bookingId: string; rating: number; comment?: string }): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user || user.role !== "CUSTOMER") return { ok: false, message: "تەنها کڕیار دەتوانێت هەڵسەنگاندن بکات" };

  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "زانیارییەکان نادروستن" };
  const { bookingId, rating, comment } = parsed.data;

  const [booking] = await db
    .select({
      id: bookings.id,
      code: bookings.bookingCode,
      status: bookings.status,
      customerId: bookings.customerId,
      technicianId: bookings.technicianId,
      technicianUserId: technicianProfiles.userId,
      reviewId: reviews.id,
    })
    .from(bookings)
    .leftJoin(technicianProfiles, eq(technicianProfiles.id, bookings.technicianId))
    .leftJoin(reviews, eq(reviews.bookingId, bookings.id))
    .where(eq(bookings.id, bookingId))
    .limit(1);

  if (!booking || booking.customerId !== user.id) return { ok: false, message: "داواکارییەکە نەدۆزرایەوە" };
  if (booking.status !== "COMPLETED" || !booking.technicianId) {
    return { ok: false, message: "تەنها دوای تەواوبوونی کار دەتوانیت هەڵسەنگاندن بکەیت" };
  }
  if (booking.reviewId) return { ok: false, message: "پێشتر هەڵسەنگاندنت بۆ ئەم داواکارییە کردووە" };

  const queries: BatchItem<"pg">[] = [
    db.insert(reviews).values({
      bookingId: booking.id,
      customerId: user.id,
      technicianId: booking.technicianId,
      rating,
      comment: comment || null,
    }),
    technicianStatsUpdate(db, booking.technicianId),
  ];
  if (booking.technicianUserId) {
    queries.push(
      db.insert(notifications).values({
        userId: booking.technicianUserId,
        titleKu: "هەڵسەنگاندنی نوێ",
        messageKu: `${user.fullName} ${rating} ئەستێرەی پێدایت بۆ داواکاری ${booking.code}.`,
        linkUrl: "/dashboard/technician",
      }),
    );
  }
  await db.batch(queries as Batch);

  updateTag(CACHE_TAGS.technicians);
  updateTag(CACHE_TAGS.stats);
  return { ok: true, message: "سوپاس! هەڵسەنگاندنەکەت تۆمار کرا" };
}
