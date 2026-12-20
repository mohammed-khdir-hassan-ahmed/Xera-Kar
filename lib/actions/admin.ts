"use server";

import { randomUUID } from "node:crypto";
import { and, eq, ne, or, sql } from "drizzle-orm";
import type { BatchItem } from "drizzle-orm/batch";
import { refresh, updateTag } from "next/cache";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth/session";
import { CACHE_TAGS, CITIES, isAdminRole, ROLE_LABELS, STATUS_META } from "@/lib/constants";
import { db } from "@/lib/db";
import {
  bookings,
  bookingStatusLogs,
  notifications,
  promoBanners,
  serviceCategories,
  services,
  technicianProfiles,
  technicianServices,
  users,
} from "@/lib/db/schema";
import { technicianStatsUpdate } from "@/lib/db/stats";
import type { ActionResult, BookingStatus, Currency, SessionUser, UserRole } from "@/lib/types";
import { bookingStatusEnum } from "@/lib/validations";

type Batch = [BatchItem<"pg">, ...BatchItem<"pg">[]];

async function requireAdmin(): Promise<SessionUser | null> {
  const user = await getCurrentUser();
  if (!user || !isAdminRole(user.role)) return null;
  return user;
}

function invalidateAll() {
  updateTag(CACHE_TAGS.catalog);
  updateTag(CACHE_TAGS.technicians);
  updateTag(CACHE_TAGS.stats);
  updateTag(CACHE_TAGS.banners);
  refresh();
}

async function requireSuperAdmin(): Promise<SessionUser | null> {
  const user = await getCurrentUser();
  if (!user || user.role !== "SUPER_ADMIN") return null;
  return user;
}

/* ------------------------------------------------------------------ */
/* 1. Service Categories (Specialties)                                 */
/* ------------------------------------------------------------------ */

const categorySchema = z.object({
  nameKu: z.string().trim().min(2, "ناوی پسپۆڕی بنووسە").max(80, "ناوەکە زۆر درێژە"),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "کۆد (slug) دەبێت پیتی ئینگلیزیی بچووک و ژمارە بێت (بۆ نموونە: ac-repair)"),
  iconName: z.string().trim().min(1).max(50).default("Wrench"),
  imageUrl: z
    .string()
    .trim()
    .max(600)
    .refine((v) => !v || v.startsWith("/") || v.startsWith("https://") || v.startsWith("http://"), {
      message: "بەستەری وێنە نادروستە",
    })
    .optional(),
  descriptionKu: z.string().trim().max(400).optional(),
  sortOrder: z.number().int().min(0).max(999).default(0),
  isActive: z.boolean().default(true),
});

export async function adminCreateCategoryAction(input: {
  nameKu: string;
  slug: string;
  iconName: string;
  imageUrl?: string;
  descriptionKu?: string;
  sortOrder?: number;
  isActive?: boolean;
}): Promise<ActionResult> {
  if (!(await requireSuperAdmin())) return { ok: false, message: "تەنها سوپەر ئەدمین دەتوانێت پسپۆڕی زیاد بکات" };

  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "زانیارییەکان نادروستن" };
  const data = parsed.data;

  const existing = await db
    .select({ id: serviceCategories.id })
    .from(serviceCategories)
    .where(or(eq(serviceCategories.slug, data.slug), eq(serviceCategories.nameKu, data.nameKu)))
    .limit(1);
  if (existing.length > 0) {
    return { ok: false, message: "پسپۆڕییەک بەم ناوە یان کۆدە پێشتر هەیە" };
  }

  const categoryId = randomUUID();
  await db.batch([
    db.insert(serviceCategories).values({
      id: categoryId,
      nameKu: data.nameKu,
      slug: data.slug,
      iconName: data.iconName,
      imageUrl: data.imageUrl || null,
      descriptionKu: data.descriptionKu || null,
      sortOrder: data.sortOrder,
      isActive: data.isActive,
    }),
    // Auto-create a default general service so the new specialty is immediately selectable for technicians & bookings
    db.insert(services).values({
      categoryId,
      titleKu: `خزمەتگوزاریی گشتیی ${data.nameKu}`,
      descriptionKu: data.descriptionKu || `پشکنین و چاککردنەوەی گشتی لە بواری ${data.nameKu}`,
      estimatedPriceMin: 15000,
      estimatedPriceMax: 35000,
      currency: "IQD",
      estimatedDurationMinutes: 45,
      isActive: true,
    }),
  ]);

  invalidateAll();
  return { ok: true, message: `پسپۆڕی «${data.nameKu}» و خزمەتگوزارییە بنەڕەتییەکەی زیاد کران` };
}

export async function adminUpdateCategoryAction(input: {
  id: string;
  nameKu: string;
  slug: string;
  iconName: string;
  imageUrl?: string;
  descriptionKu?: string;
  sortOrder?: number;
  isActive: boolean;
}): Promise<ActionResult> {
  if (!(await requireSuperAdmin())) return { ok: false, message: "تەنها سوپەر ئەدمین دەتوانێت پسپۆڕی دەستکاری بکات" };
  if (!z.uuid().safeParse(input.id).success) return { ok: false, message: "ناسنامەی پسپۆڕی نادروستە" };

  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "زانیارییەکان نادروستن" };
  const data = parsed.data;

  const conflict = await db
    .select({ id: serviceCategories.id })
    .from(serviceCategories)
    .where(
      and(
        ne(serviceCategories.id, input.id),
        or(eq(serviceCategories.slug, data.slug), eq(serviceCategories.nameKu, data.nameKu)),
      ),
    )
    .limit(1);
  if (conflict.length > 0) {
    return { ok: false, message: "پسپۆڕییەکی تر بەم ناوە یان کۆدە بوونی هەیە" };
  }

  await db
    .update(serviceCategories)
    .set({
      nameKu: data.nameKu,
      slug: data.slug,
      iconName: data.iconName,
      imageUrl: data.imageUrl || null,
      descriptionKu: data.descriptionKu || null,
      sortOrder: data.sortOrder,
      isActive: data.isActive,
    })
    .where(eq(serviceCategories.id, input.id));

  invalidateAll();
  return { ok: true, message: `پسپۆڕی «${data.nameKu}» نوێ کرایەوە` };
}

export async function adminDeleteCategoryAction(categoryId: string): Promise<ActionResult> {
  if (!(await requireSuperAdmin())) return { ok: false, message: "تەنها سوپەر ئەدمین دەتوانێت پسپۆڕی بسڕێتەوە" };
  if (!z.uuid().safeParse(categoryId).success) return { ok: false, message: "ناسنامەی پسپۆڕی نادروستە" };

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)`.mapWith(Number) })
    .from(services)
    .where(eq(services.categoryId, categoryId));

  if (count > 0) {
    return {
      ok: false,
      message: `ناتوانرێت بسڕدرێتەوە چونکە ${count} خزمەتگوزاری لە ژێر ئەم پسپۆڕییەدایە. دەتوانیت ناچالاکی بکەیت.`,
    };
  }

  await db.delete(serviceCategories).where(eq(serviceCategories.id, categoryId));
  invalidateAll();
  return { ok: true, message: "پسپۆڕییەکە سڕایەوە" };
}

/* ------------------------------------------------------------------ */
/* 2. Services & Pricing Catalog                                       */
/* ------------------------------------------------------------------ */

const serviceSchema = z
  .object({
    categoryId: z.uuid("پسپۆڕییەک هەڵبژێرە"),
    titleKu: z.string().trim().min(2, "ناوی خزمەتگوزاری بنووسە").max(150, "ناوەکە زۆر درێژە"),
    descriptionKu: z.string().trim().max(500).optional(),
    estimatedPriceMin: z.number().min(0, "نرخ نابێت لە 0 کەمتر بێت").max(100_000_000),
    estimatedPriceMax: z.number().min(0, "نرخ نابێت لە 0 کەمتر بێت").max(100_000_000),
    currency: z.enum(["IQD", "USD"]).default("IQD"),
    estimatedDurationMinutes: z.number().int().min(5, "ماوە دەبێت لانیکەم 5 خولەک بێت").max(1440),
    isActive: z.boolean().default(true),
  })
  .superRefine((d, ctx) => {
    if (d.estimatedPriceMax < d.estimatedPriceMin) {
      ctx.addIssue({ code: "custom", path: ["estimatedPriceMax"], message: "بەرزترین نرخ نابێت لە کەمترین نرخ کەمتر بێت" });
    }
  });

export async function adminCreateServiceAction(input: {
  categoryId: string;
  titleKu: string;
  descriptionKu?: string;
  estimatedPriceMin: number;
  estimatedPriceMax: number;
  currency?: Currency;
  estimatedDurationMinutes: number;
  isActive?: boolean;
}): Promise<ActionResult> {
  if (!(await requireSuperAdmin())) return { ok: false, message: "تەنها سوپەر ئەدمین دەتوانێت خزمەتگوزاری زیاد بکات" };

  const parsed = serviceSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "زانیارییەکان نادروستن" };
  const data = parsed.data;

  const existing = await db
    .select({ id: services.id })
    .from(services)
    .where(and(eq(services.categoryId, data.categoryId), eq(services.titleKu, data.titleKu)))
    .limit(1);
  if (existing.length > 0) {
    return { ok: false, message: "خزمەتگوزارییەک بەم ناوە لەم پسپۆڕییەدا پێشتر هەیە" };
  }

  await db.insert(services).values({
    categoryId: data.categoryId,
    titleKu: data.titleKu,
    descriptionKu: data.descriptionKu || null,
    estimatedPriceMin: data.estimatedPriceMin,
    estimatedPriceMax: data.estimatedPriceMax,
    currency: data.currency,
    estimatedDurationMinutes: data.estimatedDurationMinutes,
    isActive: data.isActive,
  });

  invalidateAll();
  return { ok: true, message: `خزمەتگوزاری «${data.titleKu}» زیاد کرا` };
}

export async function adminUpdateServiceAction(input: {
  id: string;
  categoryId: string;
  titleKu: string;
  descriptionKu?: string;
  estimatedPriceMin: number;
  estimatedPriceMax: number;
  currency?: Currency;
  estimatedDurationMinutes: number;
  isActive: boolean;
}): Promise<ActionResult> {
  if (!(await requireSuperAdmin())) return { ok: false, message: "تەنها سوپەر ئەدمین دەتوانێت خزمەتگوزاری دەستکاری بکات" };
  if (!z.uuid().safeParse(input.id).success) return { ok: false, message: "ناسنامەی خزمەتگوزاری نادروستە" };

  const parsed = serviceSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "زانیارییەکان نادروستن" };
  const data = parsed.data;

  const conflict = await db
    .select({ id: services.id })
    .from(services)
    .where(and(ne(services.id, input.id), eq(services.categoryId, data.categoryId), eq(services.titleKu, data.titleKu)))
    .limit(1);
  if (conflict.length > 0) {
    return { ok: false, message: "خزمەتگوزارییەکی تر بەم ناوە لەم پسپۆڕییەدا هەیە" };
  }

  await db
    .update(services)
    .set({
      categoryId: data.categoryId,
      titleKu: data.titleKu,
      descriptionKu: data.descriptionKu || null,
      estimatedPriceMin: data.estimatedPriceMin,
      estimatedPriceMax: data.estimatedPriceMax,
      currency: data.currency,
      estimatedDurationMinutes: data.estimatedDurationMinutes,
      isActive: data.isActive,
    })
    .where(eq(services.id, input.id));

  invalidateAll();
  return { ok: true, message: `خزمەتگوزاری «${data.titleKu}» نوێ کرایەوە` };
}

export async function adminDeleteServiceAction(serviceId: string): Promise<ActionResult> {
  if (!(await requireSuperAdmin())) return { ok: false, message: "تەنها سوپەر ئەدمین دەتوانێت خزمەتگوزاری بسڕێتەوە" };
  if (!z.uuid().safeParse(serviceId).success) return { ok: false, message: "ناسنامەی خزمەتگوزاری نادروستە" };

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)`.mapWith(Number) })
    .from(bookings)
    .where(eq(bookings.serviceId, serviceId));

  if (count > 0) {
    return {
      ok: false,
      message: `ناتوانرێت بسڕدرێتەوە چونکە ${count} داواکاری پێیەوە بەستراوە. دەتوانیت ناچالاکی بکەیت.`,
    };
  }

  await db.delete(services).where(eq(services.id, serviceId));
  invalidateAll();
  return { ok: true, message: "خزمەتگوزارییەکە سڕایەوە" };
}

/* ------------------------------------------------------------------ */
/* 3. Technicians (Direct Creation & Full Profile Edit)                */
/* ------------------------------------------------------------------ */

const createTechnicianSchema = z.object({
  fullName: z.string().trim().min(3, "ناوی تەواوی تەکنیکار بنووسە").max(120),
  email: z.string().trim().toLowerCase().pipe(z.email("ئیمەیڵێکی دروست بنووسە")),
  phone: z
    .string()
    .trim()
    .regex(/^07\d{9}$/, "ژمارە مۆبایل دەبێت 11 ژمارە بێت و بە 07 دەست پێبکات"),
  city: z.enum(CITIES, "شار هەڵبژێرە"),
  serviceArea: z.array(z.string().trim().min(1)).default([]),
  yearsOfExperience: z.number().int().min(0).max(70).default(1),
  baseVisitFee: z.number().min(0).max(100_000_000).default(10000),
  currency: z.enum(["IQD", "USD"]).default("IQD"),
  bio: z.string().trim().max(1000).optional(),
  avatarUrl: z.string().trim().url().optional().or(z.literal("")),
  serviceIds: z.array(z.uuid()).min(1, "لانیکەم خزمەتگوزارییەک بۆ ئەم تەکنیکارە هەڵبژێرە"),
  isVerified: z.boolean().default(true),
  isAvailable: z.boolean().default(true),
});

export async function adminCreateTechnicianAction(input: {
  fullName: string;
  email: string;
  phone: string;
  city: string;
  serviceArea: string[];
  yearsOfExperience: number;
  baseVisitFee: number;
  currency?: Currency;
  bio?: string;
  avatarUrl?: string;
  serviceIds: string[];
  isVerified?: boolean;
  isAvailable?: boolean;
}): Promise<ActionResult> {
  if (!(await requireAdmin())) return { ok: false, message: "تەنها سوپەر ئەدمین دەتوانێت ئەم کارە بکات" };

  const parsed = createTechnicianSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "زانیارییەکان نادروستن" };
  const data = parsed.data;

  const taken = await db
    .select({ email: users.email, phone: users.phone })
    .from(users)
    .where(or(sql`lower(${users.email}) = ${data.email}`, eq(users.phone, data.phone)));

  if (taken.some((u) => u.email.toLowerCase() === data.email)) {
    return { ok: false, message: "ئەم ئیمەیڵە پێشتر لە سیستەمدا تۆمار کراوە" };
  }
  if (taken.some((u) => u.phone === data.phone)) {
    return { ok: false, message: "ئەم ژمارە مۆبایلە پێشتر تۆمار کراوە" };
  }

  const userId = randomUUID();
  const profileId = randomUUID();

  await db.batch([
    db.insert(users).values({
      id: userId,
      fullName: data.fullName,
      email: data.email,
      phone: data.phone,
      avatarUrl: data.avatarUrl || null,
      role: "TECHNICIAN",
      isActive: true,
    }),
    db.insert(technicianProfiles).values({
      id: profileId,
      userId,
      bio: data.bio || null,
      city: data.city,
      serviceArea: data.serviceArea,
      yearsOfExperience: data.yearsOfExperience,
      baseVisitFee: data.baseVisitFee,
      currency: data.currency,
      isVerified: data.isVerified,
      isAvailable: data.isVerified ? data.isAvailable : false,
    }),
    db.insert(technicianServices).values(
      Array.from(new Set(data.serviceIds)).map((serviceId) => ({
        technicianId: profileId,
        serviceId,
      })),
    ),
  ]);

  invalidateAll();
  return {
    ok: true,
    message: `تەکنیکار «${data.fullName}» زیاد کرا. کاتێک بە ئیمەیڵەکەی (${data.email}) بچێتە ژوورەوە یەکسەر دەچێتە داشبۆردی تەکنیکار.`,
  };
}

const updateTechnicianSchema = z.object({
  technicianId: z.uuid(),
  fullName: z.string().trim().min(3, "ناوی تەواو بنووسە").max(120),
  phone: z
    .string()
    .trim()
    .regex(/^07\d{9}$/, "ژمارە مۆبایل دەبێت 11 ژمارە بێت و بە 07 دەست پێبکات"),
  city: z.enum(CITIES, "شار هەڵبژێرە"),
  serviceArea: z.array(z.string().trim().min(1)).default([]),
  yearsOfExperience: z.number().int().min(0).max(70),
  baseVisitFee: z.number().min(0).max(100_000_000),
  bio: z.string().trim().max(1000).optional(),
  avatarUrl: z.string().trim().url().optional().or(z.literal("")),
  serviceIds: z.array(z.uuid()).min(1, "لانیکەم خزمەتگوزارییەک هەڵبژێرە"),
  isVerified: z.boolean(),
  isAvailable: z.boolean(),
});

export async function adminUpdateTechnicianAction(input: {
  technicianId: string;
  fullName: string;
  phone: string;
  city: string;
  serviceArea: string[];
  yearsOfExperience: number;
  baseVisitFee: number;
  bio?: string;
  avatarUrl?: string;
  serviceIds: string[];
  isVerified: boolean;
  isAvailable: boolean;
}): Promise<ActionResult> {
  if (!(await requireAdmin())) return { ok: false, message: "تەنها سوپەر ئەدمین دەتوانێت ئەم کارە بکات" };

  const parsed = updateTechnicianSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "زانیارییەکان نادروستن" };
  const data = parsed.data;

  const [existing] = await db
    .select({ id: technicianProfiles.id, userId: technicianProfiles.userId, isVerified: technicianProfiles.isVerified })
    .from(technicianProfiles)
    .where(eq(technicianProfiles.id, data.technicianId))
    .limit(1);
  if (!existing) return { ok: false, message: "تەکنیکارەکە نەدۆزرایەوە" };

  const phoneTaken = await db
    .select({ id: users.id })
    .from(users)
    .where(and(eq(users.phone, data.phone), ne(users.id, existing.userId)))
    .limit(1);
  if (phoneTaken.length > 0) return { ok: false, message: "ئەم ژمارە مۆبایلە بە هەژمارێکی ترەوە بەستراوە" };

  const uniqueServiceIds = Array.from(new Set(data.serviceIds));
  const queries: Batch = [
    db
      .update(users)
      .set({
        fullName: data.fullName,
        phone: data.phone,
        ...(data.avatarUrl !== undefined ? { avatarUrl: data.avatarUrl || null } : {}),
      })
      .where(eq(users.id, existing.userId)),
    db
      .update(technicianProfiles)
      .set({
        bio: data.bio || null,
        city: data.city,
        serviceArea: data.serviceArea,
        yearsOfExperience: data.yearsOfExperience,
        baseVisitFee: data.baseVisitFee,
        isVerified: data.isVerified,
        isAvailable: data.isVerified ? data.isAvailable : false,
      })
      .where(eq(technicianProfiles.id, existing.id)),
    db.delete(technicianServices).where(eq(technicianServices.technicianId, existing.id)),
    db.insert(technicianServices).values(uniqueServiceIds.map((serviceId) => ({ technicianId: existing.id, serviceId }))),
  ];

  if (existing.isVerified !== data.isVerified) {
    queries.push(
      db.insert(notifications).values({
        userId: existing.userId,
        titleKu: data.isVerified ? "هەژمارەکەت پشتڕاست کرایەوە" : "پشتڕاستکردنەوەی هەژمارەکەت لابرا",
        messageKu: data.isVerified
          ? "پیرۆزە! ئێستا لە لیستی تەکنیکارەکاندا دەردەکەویت و دەتوانیت داواکاری وەربگریت."
          : "بۆ زانیاری زیاتر پەیوەندی بە بەڕێوەبەرایەتییەوە بکە.",
        linkUrl: "/dashboard/technician",
      }),
    );
  }

  await db.batch(queries);
  invalidateAll();
  return { ok: true, message: `زانیارییەکانی «${data.fullName}» نوێ کرایەوە` };
}

/* ------------------------------------------------------------------ */
/* 4. Bookings Dispatch & Override                                     */
/* ------------------------------------------------------------------ */

export async function adminAssignTechnicianAction(input: {
  bookingId: string;
  technicianId: string;
}): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!admin) return { ok: false, message: "تەنها سوپەر ئەدمین دەتوانێت ئەم کارە بکات" };
  if (!z.uuid().safeParse(input.bookingId).success || !z.uuid().safeParse(input.technicianId).success) {
    return { ok: false, message: "زانیارییەکان نادروستن" };
  }

  const [[booking], [tech]] = await Promise.all([
    db
      .select({
        id: bookings.id,
        code: bookings.bookingCode,
        status: bookings.status,
        customerId: bookings.customerId,
      })
      .from(bookings)
      .where(eq(bookings.id, input.bookingId))
      .limit(1),
    db
      .select({
        id: technicianProfiles.id,
        userId: technicianProfiles.userId,
        fullName: users.fullName,
      })
      .from(technicianProfiles)
      .innerJoin(users, eq(users.id, technicianProfiles.userId))
      .where(and(eq(technicianProfiles.id, input.technicianId), eq(technicianProfiles.isVerified, true)))
      .limit(1),
  ]);

  if (!booking) return { ok: false, message: "داواکارییەکە نەدۆزرایەوە" };
  if (!tech) return { ok: false, message: "تەکنیکارەکە نەدۆزرایەوە یان پشتڕاست نەکراوەتەوە" };

  const nextStatus: BookingStatus = booking.status === "PENDING" ? "ACCEPTED" : booking.status;

  await db.batch([
    db
      .update(bookings)
      .set({ technicianId: tech.id, status: nextStatus })
      .where(eq(bookings.id, booking.id)),
    db.insert(bookingStatusLogs).values({
      bookingId: booking.id,
      status: nextStatus,
      changedByUserId: admin.id,
      note: `تەکنیکار «${tech.fullName}» لەلایەن سوپەر ئەدمینەوە دیاری کرا`,
    }),
    db.insert(notifications).values([
      {
        userId: tech.userId,
        titleKu: `داواکاریی نوێ #${booking.code} بۆ تۆ دیاری کرا`,
        messageKu: `سوپەر ئەدمین داواکاری #${booking.code}ـی بۆ تۆ نارد. تکایە بەدواداچوونی بۆ بکە.`,
        linkUrl: "/dashboard/technician",
      },
      {
        userId: booking.customerId,
        titleKu: `تەکنیکار بۆ داواکاری #${booking.code} دیاری کرا`,
        messageKu: `تەکنیکار «${tech.fullName}» بۆ چارەسەرکردنی داواکارییەکەت دیاری کرا.`,
        linkUrl: "/dashboard/customer",
      },
    ]),
  ]);

  invalidateAll();
  return { ok: true, message: `«${tech.fullName}» بۆ داواکاری #${booking.code} دیاری کرا` };
}

export async function adminUpdateBookingStatusAction(input: {
  bookingId: string;
  nextStatus: BookingStatus;
  finalPrice?: number;
  reason?: string;
}): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!admin) return { ok: false, message: "تەنها سوپەر ئەدمین دەتوانێت ئەم کارە بکات" };

  const parsed = z
    .object({
      bookingId: z.uuid(),
      nextStatus: bookingStatusEnum,
      finalPrice: z.number().nonnegative().max(100_000_000).optional(),
      reason: z.string().trim().max(500).optional(),
    })
    .safeParse(input);
  if (!parsed.success) return { ok: false, message: "زانیارییەکان نادروستن" };
  const { bookingId, nextStatus, finalPrice, reason } = parsed.data;

  const [booking] = await db
    .select({
      id: bookings.id,
      code: bookings.bookingCode,
      customerId: bookings.customerId,
      technicianId: bookings.technicianId,
      quotedPrice: bookings.quotedPrice,
      technicianUserId: technicianProfiles.userId,
    })
    .from(bookings)
    .leftJoin(technicianProfiles, eq(technicianProfiles.id, bookings.technicianId))
    .where(eq(bookings.id, bookingId))
    .limit(1);
  if (!booking) return { ok: false, message: "داواکارییەکە نەدۆزرایەوە" };

  const patch: Partial<typeof bookings.$inferInsert> = { status: nextStatus };
  if (nextStatus === "COMPLETED") {
    patch.completedAt = new Date();
    patch.finalPrice = finalPrice ?? booking.quotedPrice ?? null;
  }
  if (nextStatus === "CANCELLED" || nextStatus === "REJECTED") {
    patch.cancellationReason = reason || "لەلایەن سوپەر ئەدمینەوە گۆڕدرا";
  }

  const label = STATUS_META[nextStatus].label;
  const queries: Batch = [
    db.update(bookings).set(patch).where(eq(bookings.id, booking.id)),
    db.insert(bookingStatusLogs).values({
      bookingId: booking.id,
      status: nextStatus,
      changedByUserId: admin.id,
      note: reason || `دۆخ لەلایەن سوپەر ئەدمینەوە گۆڕدرا بۆ «${label}»`,
    }),
    db.insert(notifications).values({
      userId: booking.customerId,
      titleKu: `داواکاری #${booking.code}: ${label}`,
      messageKu: `دۆخی داواکارییەکەت گۆڕدرا بۆ «${label}».`,
      linkUrl: "/dashboard/customer",
    }),
  ];

  if (booking.technicianUserId) {
    queries.push(
      db.insert(notifications).values({
        userId: booking.technicianUserId,
        titleKu: `داواکاری #${booking.code}: ${label}`,
        messageKu: `سوپەر ئەدمین دۆخی داواکاری #${booking.code}ـی گۆڕی بۆ «${label}».`,
        linkUrl: "/dashboard/technician",
      }),
    );
  }
  if (nextStatus === "COMPLETED" && booking.technicianId) {
    queries.push(technicianStatsUpdate(db, booking.technicianId));
  }

  await db.batch(queries);
  invalidateAll();
  return { ok: true, message: `دۆخی داواکاری #${booking.code} گۆڕدرا بۆ «${label}»` };
}

/* ------------------------------------------------------------------ */
/* 5. Users & Role Management                                          */
/* ------------------------------------------------------------------ */

export async function adminUpdateUserRoleAction(input: {
  userId: string;
  role: UserRole;
}): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!admin) return { ok: false, message: "تەنها سوپەر ئەدمین دەتوانێت ئەم کارە بکات" };
  if (!z.uuid().safeParse(input.userId).success) return { ok: false, message: "ناسنامەی بەکارهێنەر نادروستە" };
  if (input.userId === admin.id && input.role !== "ADMIN") {
    return { ok: false, message: "ناتوانیت ڕۆڵی سوپەر ئەدمین لە هەژمارەکەی خۆت لابەیت" };
  }

  const [target] = await db
    .select({ id: users.id, fullName: users.fullName, role: users.role })
    .from(users)
    .where(eq(users.id, input.userId))
    .limit(1);
  if (!target) return { ok: false, message: "بەکارهێنەرەکە نەدۆزرایەوە" };

  const queries: Batch = [
    db.update(users).set({ role: input.role }).where(eq(users.id, target.id)),
    db.insert(notifications).values({
      userId: target.id,
      titleKu: "ڕۆڵی هەژمارەکەت نوێ کرایەوە",
      messageKu: `هەژمارەکەت کرا بە «${ROLE_LABELS[input.role]}».`,
      linkUrl: "/dashboard",
    }),
  ];

  // If promoted/switched to TECHNICIAN, ensure a technician profile exists.
  if (input.role === "TECHNICIAN") {
    const [existingProfile] = await db
      .select({ id: technicianProfiles.id })
      .from(technicianProfiles)
      .where(eq(technicianProfiles.userId, target.id))
      .limit(1);

    if (!existingProfile) {
      queries.push(
        db.insert(technicianProfiles).values({
          userId: target.id,
          city: "هەولێر",
          isVerified: true,
          isAvailable: true,
        }),
      );
    }
  }

  await db.batch(queries);
  invalidateAll();
  return { ok: true, message: `ڕۆڵی «${target.fullName}» گۆڕدرا بۆ «${ROLE_LABELS[input.role]}»` };
}

export async function adminToggleUserActiveAction(input: {
  userId: string;
  isActive: boolean;
}): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!admin) return { ok: false, message: "تەنها سوپەر ئەدمین دەتوانێت ئەم کارە بکات" };
  if (!z.uuid().safeParse(input.userId).success) return { ok: false, message: "ناسنامەی بەکارهێنەر نادروستە" };
  if (input.userId === admin.id && !input.isActive) {
    return { ok: false, message: "ناتوانیت هەژمارەکەی خۆت بلۆک بکەیت" };
  }

  const [updated] = await db
    .update(users)
    .set({ isActive: input.isActive })
    .where(eq(users.id, input.userId))
    .returning({ fullName: users.fullName });
  if (!updated) return { ok: false, message: "بەکارهێنەرەکە نەدۆزرایەوە" };

  invalidateAll();
  return {
    ok: true,
    message: input.isActive ? `هەژماری «${updated.fullName}» چالاک کرایەوە` : `هەژماری «${updated.fullName}» بلۆک کرا`,
  };
}

export async function adminDeleteUserAction(userId: string): Promise<ActionResult> {
  const admin = await requireAdmin();
  if (!admin) return { ok: false, message: "تەنها سوپەر ئەدمین دەتوانێت ئەم کارە بکات" };
  if (!z.uuid().safeParse(userId).success) return { ok: false, message: "ناسنامەی بەکارهێنەر نادروستە" };
  if (userId === admin.id) {
    return { ok: false, message: "ناتوانیت هەژمارەکەی خۆت بسڕیتەوە" };
  }

  try {
    const [deleted] = await db
      .delete(users)
      .where(eq(users.id, userId))
      .returning({ fullName: users.fullName });
    if (!deleted) return { ok: false, message: "بەکارهێنەرەکە نەدۆزرایەوە" };

    invalidateAll();
    return { ok: true, message: `هەژماری «${deleted.fullName}» بە تەواوی سڕایەوە` };
  } catch {
    return {
      ok: false,
      message: "ناتوانرێت ئەم هەژمارە بسڕدرێتەوە چونکە داواکاریی تۆمارکراوی پێوەیە. دەتوانیت بلۆکی بکەیت یان ڕۆڵەکەی بگۆڕیت.",
    };
  }
}

/* ------------------------------------------------------------------ */
/* 6. Promo Banners & Ads Carousel                                     */
/* ------------------------------------------------------------------ */

const bannerSchema = z.object({
  titleKu: z.string().trim().min(2, "ناونیشانی ڕیکلام بنووسە").max(140, "ناونیشان زۆر درێژە"),
  subtitleKu: z.string().trim().max(260).optional(),
  badgeKu: z.string().trim().max(60).optional(),
  ctaLabelKu: z.string().trim().max(60).optional(),
  linkUrl: z
    .string()
    .trim()
    .max(500)
    .refine((v) => !v || v.startsWith("/") || v.startsWith("https://") || v.startsWith("http://"), {
      message: "بەستەر دەبێت بە / یان https:// دەست پێبکات",
    })
    .optional(),
  imageUrl: z.string().trim().min(1, "تکایە وێنەیەک بۆ ڕیکلامەکە دابنێ"),
  sortOrder: z.number().int().min(0).max(999).default(0),
  isActive: z.boolean().default(true),
});

export async function adminCreateBannerAction(input: {
  titleKu: string;
  subtitleKu?: string;
  badgeKu?: string;
  ctaLabelKu?: string;
  linkUrl?: string;
  imageUrl: string;
  sortOrder?: number;
  isActive?: boolean;
}): Promise<ActionResult> {
  if (!(await requireAdmin())) return { ok: false, message: "تەنها سوپەر ئەدمین دەتوانێت ئەم کارە بکات" };

  const parsed = bannerSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "زانیارییەکان نادروستن" };
  const data = parsed.data;

  await db.insert(promoBanners).values({
    titleKu: data.titleKu,
    subtitleKu: data.subtitleKu || null,
    badgeKu: data.badgeKu || null,
    ctaLabelKu: data.ctaLabelKu || null,
    linkUrl: data.linkUrl || null,
    imageUrl: data.imageUrl,
    sortOrder: data.sortOrder,
    isActive: data.isActive,
  });

  invalidateAll();
  return { ok: true, message: `ڕیکلامی «${data.titleKu}» بە سەرکەوتوویی زیاد کرا` };
}

export async function adminUpdateBannerAction(input: {
  id: string;
  titleKu: string;
  subtitleKu?: string;
  badgeKu?: string;
  ctaLabelKu?: string;
  linkUrl?: string;
  imageUrl: string;
  sortOrder?: number;
  isActive: boolean;
}): Promise<ActionResult> {
  if (!(await requireAdmin())) return { ok: false, message: "تەنها سوپەر ئەدمین دەتوانێت ئەم کارە بکات" };
  if (!z.uuid().safeParse(input.id).success) return { ok: false, message: "ناسنامەی ڕیکلام نادروستە" };

  const parsed = bannerSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "زانیارییەکان نادروستن" };
  const data = parsed.data;

  await db
    .update(promoBanners)
    .set({
      titleKu: data.titleKu,
      subtitleKu: data.subtitleKu || null,
      badgeKu: data.badgeKu || null,
      ctaLabelKu: data.ctaLabelKu || null,
      linkUrl: data.linkUrl || null,
      imageUrl: data.imageUrl,
      sortOrder: data.sortOrder,
      isActive: data.isActive,
    })
    .where(eq(promoBanners.id, input.id));

  invalidateAll();
  return { ok: true, message: `ڕیکلامی «${data.titleKu}» نوێ کرایەوە` };
}

export async function adminDeleteBannerAction(bannerId: string): Promise<ActionResult> {
  if (!(await requireAdmin())) return { ok: false, message: "تەنها سوپەر ئەدمین دەتوانێت ئەم کارە بکات" };
  if (!z.uuid().safeParse(bannerId).success) return { ok: false, message: "ناسنامەی ڕیکلام نادروستە" };

  await db.delete(promoBanners).where(eq(promoBanners.id, bannerId));
  invalidateAll();
  return { ok: true, message: "ڕیکلامەکە سڕایەوە" };
}
