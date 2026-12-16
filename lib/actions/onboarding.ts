"use server";

import { randomUUID } from "node:crypto";
import { auth, currentUser } from "@clerk/nextjs/server";
import { and, eq, or, sql } from "drizzle-orm";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getAuthState, safeNextPath } from "@/lib/auth/session";
import { CACHE_TAGS, CITIES, dashboardPathFor } from "@/lib/constants";
import { db } from "@/lib/db";
import { serviceCategories, services, technicianProfiles, technicianServices, users } from "@/lib/db/schema";
import type { ActionState } from "@/lib/types";
import { formValues, parseFormData } from "@/lib/validations";

const onboardingSchema = z
  .object({
    role: z.enum(["CUSTOMER", "TECHNICIAN"], "ڕۆڵەکەت هەڵبژێرە"),
    fullName: z.string().trim().min(3, "ناوی تەواو بنووسە").max(120, "ناوەکە زۆر درێژە"),
    phone: z
      .string()
      .trim()
      .regex(/^07\d{9}$/, "ژمارەی مۆبایل دەبێت ١١ ژمارە بێت و بە 07 دەست پێبکات"),
    city: z.enum(CITIES, "شار هەڵبژێرە"),
    categorySlug: z.string().optional(),
    next: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.role === "TECHNICIAN" && !data.categorySlug) {
      ctx.addIssue({ code: "custom", path: ["categorySlug"], message: "پسپۆڕییەکەت هەڵبژێرە" });
    }
  });

/**
 * Creates the app profile (users row, + technician profile) for a person who
 * signed up through Clerk. Runs once, right after sign-up.
 */
export async function completeOnboardingAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { userId } = await auth();
  if (!userId) return { ok: false, message: "تکایە سەرەتا بچۆ ژوورەوە" };

  const existing = await getAuthState();
  if (existing.user) redirect(dashboardPathFor(existing.user.role));

  const parsed = parseFormData(onboardingSchema, formData);
  if (!parsed.success) return parsed.state;
  const data = parsed.data;
  const values = formValues(formData);

  const clerkUser = await currentUser();
  const primary = clerkUser?.emailAddresses.find((e) => e.id === clerkUser.primaryEmailAddressId);
  if (!primary) return { ok: false, message: "ئیمەیڵی هەژمارەکەت نەدۆزرایەوە", values };
  const email = primary.emailAddress.toLowerCase();

  const taken = await db
    .select({ email: users.email, phone: users.phone })
    .from(users)
    .where(or(sql`lower(${users.email}) = ${email}`, eq(users.phone, data.phone)));
  if (taken.some((u) => u.email.toLowerCase() === email)) {
    return { ok: false, message: "ئەم ئیمەیڵە بە هەژمارێکی ترەوە بەستراوە. پەیوەندی بە پشتگیرییەوە بکە.", values };
  }
  if (taken.some((u) => u.phone === data.phone)) {
    return { ok: false, message: "تکایە هەڵەکان چاک بکە", fieldErrors: { phone: "ئەم ژمارە مۆبایلە پێشتر تۆمار کراوە" }, values };
  }

  const userRow = {
    id: randomUUID(),
    clerkId: userId,
    fullName: data.fullName,
    email,
    phone: data.phone,
    passwordHash: null,
    role: data.role,
    emailVerifiedAt: primary.verification?.status === "verified" ? new Date() : null,
    avatarUrl: clerkUser?.hasImage ? clerkUser.imageUrl : null,
  } as const;

  if (data.role === "TECHNICIAN") {
    const categoryServices = await db
      .select({ id: services.id })
      .from(services)
      .innerJoin(serviceCategories, eq(serviceCategories.id, services.categoryId))
      .where(and(eq(serviceCategories.slug, data.categorySlug!), eq(services.isActive, true)));
    if (categoryServices.length === 0) {
      return { ok: false, message: "پسپۆڕییەکە نەدۆزرایەوە", fieldErrors: { categorySlug: "پسپۆڕییەکی تر هەڵبژێرە" }, values };
    }
    const profileId = randomUUID();
    await db.batch([
      db.insert(users).values(userRow),
      db.insert(technicianProfiles).values({ id: profileId, userId: userRow.id, city: data.city }),
      db.insert(technicianServices).values(categoryServices.map((s) => ({ technicianId: profileId, serviceId: s.id }))),
    ]);
    updateTag(CACHE_TAGS.technicians);
  } else {
    await db.insert(users).values(userRow);
  }

  redirect((data.role === "CUSTOMER" && safeNextPath(data.next)) || dashboardPathFor(data.role));
}
