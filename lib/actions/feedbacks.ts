"use server";

import { and, eq } from "drizzle-orm";
import { refresh, updateTag } from "next/cache";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth/session";
import { CACHE_TAGS, CITIES } from "@/lib/constants";
import { db } from "@/lib/db";
import { notifications, siteFeedbacks, users } from "@/lib/db/schema";
import type { ActionResult } from "@/lib/types";

const submitFeedbackSchema = z.object({
  authorName: z.string().trim().min(2, "ناوەکەت بنووسە").max(120),
  city: z.enum(CITIES, "شارەکەت هەڵبژێرە"),
  serviceLabel: z.string().trim().max(120).optional(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(8, "تکایە بۆچوونەکەت بە ڕوونی بنووسە (لانیکەم 8 پیت)").max(600),
});

/** Public action: any customer/visitor submits feedback for Super Admin review. */
export async function submitFeedbackAction(input: {
  authorName: string;
  city: string;
  serviceLabel?: string;
  rating: number;
  comment: string;
}): Promise<ActionResult> {
  const parsed = submitFeedbackSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "زانیارییەکان نادروستن" };
  }
  const data = parsed.data;

  await db.insert(siteFeedbacks).values({
    authorName: data.authorName,
    city: data.city,
    serviceLabel: data.serviceLabel || null,
    rating: data.rating,
    comment: data.comment,
    status: "PENDING",
  });

  // Notify active Super Admins so they can review & approve immediately
  const admins = await db
    .select({ id: users.id })
    .from(users)
    .where(and(eq(users.role, "ADMIN"), eq(users.isActive, true)));

  if (admins.length > 0) {
    await db.insert(notifications).values(
      admins.map((a) => ({
        userId: a.id,
        titleKu: `فیدباکی نوێ لە ${data.authorName} (${data.rating}★)`,
        messageKu: `«${data.comment.slice(0, 90)}» — چاوەڕێی پەسەندکردنە لە پانێڵی سوپەر ئەدمین.`,
        linkUrl: "/dashboard/admin",
      })),
    );
  }

  return {
    ok: true,
    message: "سوپاس! فیدباکەکەت نێردرا بۆ بەڕێوەبەرایەتی و دوای پەسەندکردن لە پەڕەی سەرەکی دەردەکەوێت.",
  };
}

/** Super Admin: approve or reject a feedback. */
export async function adminModerateFeedbackAction(input: {
  id: string;
  status: "APPROVED" | "REJECTED";
}): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user || (user.role !== "ADMIN" && user.role !== "SUPER_ADMIN")) return { ok: false, message: "تەنها سوپەر ئەدمین دەتوانێت ئەم کارە بکات" };
  if (!z.uuid().safeParse(input.id).success) return { ok: false, message: "ناسنامە نادروستە" };

  await db.update(siteFeedbacks).set({ status: input.status }).where(eq(siteFeedbacks.id, input.id));
  updateTag(CACHE_TAGS.stats);
  refresh();

  return {
    ok: true,
    message: input.status === "APPROVED" ? "فیدباکەکە پەسەند کرا و لە پەڕەی سەرەکی دەردەکەوێت" : "فیدباکەکە ڕەت کرایەوە",
  };
}

/** Super Admin: delete a feedback permanently. */
export async function adminDeleteFeedbackAction(id: string): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user || (user.role !== "ADMIN" && user.role !== "SUPER_ADMIN")) return { ok: false, message: "تەنها سوپەر ئەدمین دەتوانێت ئەم کارە بکات" };
  if (!z.uuid().safeParse(id).success) return { ok: false, message: "ناسنامە نادروستە" };

  await db.delete(siteFeedbacks).where(eq(siteFeedbacks.id, id));
  updateTag(CACHE_TAGS.stats);
  refresh();

  return { ok: true, message: "فیدباکەکە سڕایەوە" };
}
