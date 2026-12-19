"use server";

import { and, eq, ne, or } from "drizzle-orm";
import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth/session";
import { CACHE_TAGS, CITIES } from "@/lib/constants";
import { db } from "@/lib/db";
import { technicianProfiles, users } from "@/lib/db/schema";
import { normalizeIraqPhone, toLocalIraqPhone } from "@/lib/phone";
import type { ActionState } from "@/lib/types";
import { parseFormData } from "@/lib/validations";

const baseProfileSchema = z.object({
  fullName: z.string().trim().min(3, "ناوی تەواو دەبێت لانیکەم 3 پیت بێت").max(120, "ناوەکە زۆر درێژە"),
  phone: z
    .string()
    .trim()
    .refine((v) => Boolean(normalizeIraqPhone(v)), "تکایە ژمارە مۆبایلێکی دروستی عێراقی بنووسە (بۆ نموونە: 0770... یان +964770...)")
    .transform((v) => toLocalIraqPhone(v)),
  city: z.string().trim().min(2, "شار هەڵبژێرە یان بینووسە").max(80, "ناوی شار زۆر درێژە").optional(),
  serviceArea: z.string().trim().max(120).optional(),
  bio: z.string().trim().max(500).optional(),
  yearsOfExperience: z.coerce.number().int().min(0).max(60).optional(),
  baseVisitFee: z.coerce.number().int().min(0).max(500_000).optional(),
});

export async function updateMyProfileAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireUser();

  const parsed = parseFormData(baseProfileSchema, formData);
  if (!parsed.success) return parsed.state;
  const data = parsed.data;

  const normalizedPhone = normalizeIraqPhone(data.phone) ?? data.phone;
  const conflict = await db
    .select({ id: users.id })
    .from(users)
    .where(and(ne(users.id, user.id), or(eq(users.phone, data.phone), eq(users.phone, normalizedPhone))))
    .limit(1);

  if (conflict.length > 0) {
    return {
      ok: false,
      message: "ئەم ژمارە مۆبایلە پێشتر بۆ هەژمارێکی تر تۆمار کراوە",
      fieldErrors: { phone: "ئەم ژمارە مۆبایلە پێشتر تۆمار کراوە" },
    };
  }

  await db
    .update(users)
    .set({
      fullName: data.fullName,
      phone: data.phone,
      updatedAt: new Date(),
    })
    .where(eq(users.id, user.id));

  if (user.role === "TECHNICIAN") {
    const techPatch: Partial<typeof technicianProfiles.$inferInsert> = {};
    if (data.city) techPatch.city = data.city;
    if (data.serviceArea !== undefined) {
      const areas = data.serviceArea
        .split(/[,،]/)
        .map((s) => s.trim())
        .filter(Boolean);
      techPatch.serviceArea = areas.length > 0 ? areas : [data.city ?? "سلێمانی"];
    }
    if (data.bio !== undefined) techPatch.bio = data.bio || null;
    if (data.yearsOfExperience !== undefined && !Number.isNaN(data.yearsOfExperience)) {
      techPatch.yearsOfExperience = data.yearsOfExperience;
    }
    if (data.baseVisitFee !== undefined && !Number.isNaN(data.baseVisitFee)) {
      techPatch.baseVisitFee = data.baseVisitFee;
    }

    if (Object.keys(techPatch).length > 0) {
      await db.update(technicianProfiles).set(techPatch).where(eq(technicianProfiles.userId, user.id));
    }
  }

  updateTag(CACHE_TAGS.technicians);
  updateTag(CACHE_TAGS.stats);
  revalidatePath("/dashboard/profile");
  revalidatePath("/dashboard");

  return { ok: true, message: "زانیارییەکانی پڕۆفایلەکەت بە سەرکەوتوویی نوێ کرایەوە" };
}
