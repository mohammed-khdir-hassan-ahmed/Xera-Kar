import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth/session";
import { getNotifications, getUnreadNotificationCount } from "@/lib/data/bookings";
import { db } from "@/lib/db";
import { notifications } from "@/lib/db/schema";

const NO_STORE = { "Cache-Control": "no-store" };

/** Live polling endpoint for real-time notifications (bell badge, toast, sound, dashboard auto-refresh). */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ notifications: [], unreadCount: 0 }, { status: 401, headers: NO_STORE });
  }

  const [items, unreadCount] = await Promise.all([
    getNotifications(user.id, 20),
    getUnreadNotificationCount(user.id),
  ]);

  return NextResponse.json({ notifications: items, unreadCount }, { headers: NO_STORE });
}

const markSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("mark_all") }),
  z.object({ action: z.literal("mark_one"), id: z.uuid() }),
]);

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ ok: false }, { status: 401, headers: NO_STORE });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400, headers: NO_STORE });
  }

  const parsed = markSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false }, { status: 400, headers: NO_STORE });
  }

  if (parsed.data.action === "mark_all") {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(and(eq(notifications.userId, user.id), eq(notifications.isRead, false)));
  } else {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(and(eq(notifications.id, parsed.data.id), eq(notifications.userId, user.id)));
  }

  const unreadCount = await getUnreadNotificationCount(user.id);
  return NextResponse.json({ ok: true, unreadCount }, { headers: NO_STORE });
}
