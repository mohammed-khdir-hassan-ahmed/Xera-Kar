import { NextResponse } from "next/server";
import { destroyCurrentSession } from "@/lib/auth/session";

export async function POST() {
  await destroyCurrentSession();
  return NextResponse.json({ ok: true, message: "بە سەرکەوتوویی چوویتە دەرەوە" });
}
