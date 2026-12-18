import { desc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth/session";
import { isAdminRole } from "@/lib/constants";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";

export async function GET() {
  const currentUser = await getCurrentUser();
  if (!currentUser || !isAdminRole(currentUser.role)) {
    return NextResponse.json({ ok: false, message: "دەسەڵاتت نییە بۆ بینینی ئەم لیستە" }, { status: 403 });
  }

  const rows = await db
    .select({
      id: users.id,
      fullName: users.fullName,
      email: users.email,
      phone: users.phone,
      role: users.role,
      isActive: users.isActive,
      isProfileCompleted: users.isProfileCompleted,
      avatarUrl: users.avatarUrl,
      createdAt: users.createdAt,
    })
    .from(users)
    .orderBy(desc(users.createdAt));

  return NextResponse.json({
    ok: true,
    users: rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() })),
  });
}
