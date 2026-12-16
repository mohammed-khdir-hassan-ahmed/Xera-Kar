"use server";

import { and, eq } from "drizzle-orm";
import { refresh, updateTag } from "next/cache";
import { getCurrentUser } from "@/lib/auth/session";
import { AVAILABILITY_META, CACHE_TAGS } from "@/lib/constants";
import { db } from "@/lib/db";
import { notifications, technicianProfiles } from "@/lib/db/schema";
import type { ActionResult } from "@/lib/types";

/** The signed-in technician toggles "available / busy". */
export async function setAvailabilityAction(isAvailable: boolean): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user || user.role !== "TECHNICIAN") return { ok: false, message: "دەسەڵاتی ئەم کارەت نییە" };
  if (typeof isAvailable !== "boolean") return { ok: false, message: "دۆخەکە نادروستە" };

  const updated = await db
    .update(technicianProfiles)
    .set({ isAvailable })
    .where(eq(technicianProfiles.userId, user.id))
    .returning({ id: technicianProfiles.id });
  if (updated.length === 0) return { ok: false, message: "پرۆفایلی تەکنیکار نەدۆزرایەوە" };

  updateTag(CACHE_TAGS.technicians);
  const label = AVAILABILITY_META[isAvailable ? "available" : "busy"].label;
  return { ok: true, message: `دۆخەکەت گۆڕدرا بۆ «${label}»` };
}

/** Mark every notification of the signed-in user as read. */
export async function markNotificationsReadAction(): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "تکایە سەرەتا بچۆ ژوورەوە" };
  await db
    .update(notifications)
    .set({ isRead: true })
    .where(and(eq(notifications.userId, user.id), eq(notifications.isRead, false)));
  refresh();
  return { ok: true, message: "هەموو ئاگادارکردنەوەکان خوێندرانەوە" };
}

/** Admin: verify / un-verify a technician. */
export async function setTechnicianVerifiedAction(technicianId: string, isVerified: boolean): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") return { ok: false, message: "تەنها بەڕێوەبەر دەتوانێت ئەمە بکات" };
  if (typeof isVerified !== "boolean" || !/^[0-9a-f-]{36}$/i.test(technicianId)) {
    return { ok: false, message: "زانیارییەکان نادروستن" };
  }

  const [profile] = await db
    .update(technicianProfiles)
    .set(isVerified ? { isVerified } : { isVerified, isAvailable: false })
    .where(eq(technicianProfiles.id, technicianId))
    .returning({ userId: technicianProfiles.userId });
  if (!profile) return { ok: false, message: "تەکنیکارەکە نەدۆزرایەوە" };

  await db.insert(notifications).values({
    userId: profile.userId,
    titleKu: isVerified ? "هەژمارەکەت پشتڕاست کرایەوە" : "پشتڕاستکردنەوەی هەژمارەکەت لابرا",
    messageKu: isVerified
      ? "پیرۆزە! ئێستا لە لیستی تەکنیکارەکاندا دەردەکەویت و دەتوانیت داواکاری وەربگریت."
      : "بۆ زانیاری زیاتر پەیوەندی بە پشتگیرییەوە بکە.",
    linkUrl: "/dashboard/technician",
  });

  updateTag(CACHE_TAGS.technicians);
  updateTag(CACHE_TAGS.stats);
  return { ok: true, message: isVerified ? "تەکنیکارەکە پشتڕاست کرایەوە" : "پشتڕاستکردنەوە لابرا" };
}
