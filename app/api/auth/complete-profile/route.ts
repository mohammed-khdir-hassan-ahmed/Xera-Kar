import { randomUUID } from "node:crypto";
import { and, eq, or } from "drizzle-orm";
import type { BatchItem } from "drizzle-orm/batch";
import { updateTag } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { hashPassword, isStrongPassword } from "@/lib/auth/password";
import {
  clearPendingRegistrationCookie,
  createSessionForUser,
  getPendingRegistrationPhone,
  isSuperAdminPhone,
} from "@/lib/auth/session";
import { CACHE_TAGS, CITIES, dashboardPathFor } from "@/lib/constants";
import { db } from "@/lib/db";
import {
  notifications,
  serviceCategories,
  services,
  technicianProfiles,
  technicianServices,
  users,
} from "@/lib/db/schema";
import { toLocalIraqPhone } from "@/lib/phone";

type Batch = [BatchItem<"pg">, ...BatchItem<"pg">[]];

const bodySchema = z.object({
  fullName: z.string().trim().min(3, "ناوی تەواو بنووسە (لانیکەم 3 پیت)").max(120),
  password: z.string().min(8, "وشەی نهێنی دەبێت لانیکەم 8 پیت بێت"),
  role: z.string(),
  city: z.enum(CITIES).optional(),
  categorySlug: z.string().optional(),
});

export async function POST(request: Request) {
  const verifiedPhone = await getPendingRegistrationPhone();
  if (!verifiedPhone) {
    return NextResponse.json(
      { ok: false, message: "ماوەی پشتڕاستکردنەوەکە تەواو بووە. تکایە دووبارە کۆدی واتسئەپ داوا بکە." },
      { status: 401 },
    );
  }

  const raw = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: parsed.error.issues[0]?.message ?? "زانیارییەکان نادروستن" }, { status: 400 });
  }

  const { fullName, password, role, city, categorySlug } = parsed.data;

  if (!isStrongPassword(password)) {
    return NextResponse.json(
      { ok: false, message: "وشەی نهێنی دەبێت لانیکەم 8 پیت بێت و پیت و ژمارە لەخۆبگرێت" },
      { status: 400 },
    );
  }

  // Strictly block self-assigning ADMIN or SUPER_ADMIN
  if (role !== "CUSTOMER" && role !== "TECHNICIAN") {
    return NextResponse.json({ ok: false, message: "ناتوانیت ڕۆڵی ئەدمین هەڵبژێریت" }, { status: 403 });
  }

  // Ensure phone isn't already registered
  const local = toLocalIraqPhone(verifiedPhone);
  const [existing] = await db
    .select({ id: users.id, role: users.role })
    .from(users)
    .where(or(eq(users.phone, verifiedPhone), eq(users.phone, local)))
    .limit(1);

  if (existing) {
    await clearPendingRegistrationCookie();
    await createSessionForUser(existing.id, {
      userAgent: request.headers.get("user-agent"),
      ipAddress: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
    });
    return NextResponse.json({ ok: true, redirectTo: dashboardPathFor(existing.role) });
  }

  const effectiveRole = isSuperAdminPhone(verifiedPhone) ? "SUPER_ADMIN" : role;
  const userId = randomUUID();
  const placeholderEmail = `${verifiedPhone}@whatsapp.xerakar.app`;

  const queries: Batch = [
    db.insert(users).values({
      id: userId,
      fullName,
      email: placeholderEmail,
      phone: verifiedPhone,
      passwordHash: hashPassword(password),
      role: effectiveRole,
      isActive: true,
      isProfileCompleted: true,
    }),
  ];

  if (effectiveRole === "TECHNICIAN") {
    const profileId = randomUUID();
    queries.push(
      db.insert(technicianProfiles).values({
        id: profileId,
        userId,
        city: city ?? "هەولێر",
        isVerified: false,
        isAvailable: false,
      }),
    );

    if (categorySlug) {
      const catServices = await db
        .select({ id: services.id })
        .from(services)
        .innerJoin(serviceCategories, eq(serviceCategories.id, services.categoryId))
        .where(and(eq(serviceCategories.slug, categorySlug), eq(services.isActive, true)));

      if (catServices.length > 0) {
        queries.push(
          db.insert(technicianServices).values(catServices.map((s) => ({ technicianId: profileId, serviceId: s.id }))),
        );
      }
    }

    const admins = await db
      .select({ id: users.id })
      .from(users)
      .where(and(or(eq(users.role, "ADMIN"), eq(users.role, "SUPER_ADMIN")), eq(users.isActive, true)));

    if (admins.length > 0) {
      queries.push(
        db.insert(notifications).values(
          admins.map((a) => ({
            userId: a.id,
            titleKu: `تەکنیکاری نوێ چاوەڕێی پشتڕاستکردنەوەیە: ${fullName}`,
            messageKu: `${fullName} لە شاری ${city ?? "هەولێر"} وەک تەکنیکار تۆمار بوو.`,
            linkUrl: "/dashboard/admin",
          })),
        ),
      );
    }
  }

  await db.batch(queries);
  await clearPendingRegistrationCookie();
  await createSessionForUser(userId, {
    userAgent: request.headers.get("user-agent"),
    ipAddress: request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
  });

  if (effectiveRole === "TECHNICIAN") {
    updateTag(CACHE_TAGS.technicians);
    updateTag(CACHE_TAGS.stats);
  }

  return NextResponse.json({
    ok: true,
    redirectTo: dashboardPathFor(effectiveRole),
    message: `هەژمارەکەت بە سەرکەوتوویی دروست کرا، ${fullName}!`,
  });
}
