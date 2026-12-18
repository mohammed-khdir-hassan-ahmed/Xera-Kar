import { eq } from "drizzle-orm";
import { updateTag } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth/session";
import { CACHE_TAGS, ROLE_LABELS } from "@/lib/constants";
import { db } from "@/lib/db";
import { notifications, technicianProfiles, users } from "@/lib/db/schema";

const patchSchema = z.object({
  role: z.enum(["ADMIN", "TECHNICIAN", "CUSTOMER"]),
});

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const currentUser = await getCurrentUser();
  if (!currentUser || currentUser.role !== "SUPER_ADMIN") {
    return NextResponse.json(
      { ok: false, message: "تەنها سوپەر ئەدمین (SUPER_ADMIN) دەتوانێت ڕۆڵی بەکارهێنەران بگۆڕێت" },
      { status: 403 },
    );
  }

  const { id } = await context.params;
  if (!z.uuid().safeParse(id).success) {
    return NextResponse.json({ ok: false, message: "ناسنامەی بەکارهێنەر نادروستە" }, { status: 400 });
  }

  if (id === currentUser.id) {
    return NextResponse.json(
      { ok: false, message: "سوپەر ئەدمین ناتوانێت ڕۆڵی خۆی لابدات یان دابەزێنێت" },
      { status: 400 },
    );
  }

  const raw = await request.json().catch(() => null);
  const parsed = patchSchema.safeParse(raw);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: "ڕۆڵی هەڵبژێردراو نادروستە" }, { status: 400 });
  }

  const [target] = await db
    .select({ id: users.id, fullName: users.fullName, role: users.role })
    .from(users)
    .where(eq(users.id, id))
    .limit(1);

  if (!target) {
    return NextResponse.json({ ok: false, message: "بەکارهێنەرەکە نەدۆزرایەوە" }, { status: 404 });
  }
  if (target.role === "SUPER_ADMIN") {
    return NextResponse.json({ ok: false, message: "ناتوانرێت ڕۆڵی سوپەر ئەدمین بگۆڕدرێت" }, { status: 403 });
  }

  await db.update(users).set({ role: parsed.data.role }).where(eq(users.id, target.id));

  if (parsed.data.role === "TECHNICIAN") {
    const [existingProfile] = await db
      .select({ id: technicianProfiles.id })
      .from(technicianProfiles)
      .where(eq(technicianProfiles.userId, target.id))
      .limit(1);
    if (!existingProfile) {
      await db.insert(technicianProfiles).values({
        userId: target.id,
        city: "هەولێر",
        isVerified: true,
        isAvailable: true,
      });
    }
  }

  await db.insert(notifications).values({
    userId: target.id,
    titleKu: "ڕۆڵی هەژمارەکەت نوێ کرایەوە",
    messageKu: `ڕۆڵی هەژمارەکەت لەلایەن سوپەر ئەدمینەوە گۆڕدرا بۆ «${ROLE_LABELS[parsed.data.role]}».`,
    linkUrl: "/dashboard",
  });

  updateTag(CACHE_TAGS.technicians);
  updateTag(CACHE_TAGS.stats);

  return NextResponse.json({
    ok: true,
    message: `ڕۆڵی «${target.fullName}» گۆڕدرا بۆ «${ROLE_LABELS[parsed.data.role]}»`,
  });
}
