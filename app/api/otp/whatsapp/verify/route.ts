import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { normalizeIraqPhone, verifyPendingOtp } from "@/lib/auth/whatsapp-otp";

export async function POST(request: Request) {
  const { userId: clerkId } = await auth();
  if (!clerkId) {
    return NextResponse.json({ ok: false, message: "تکایە سەرەتا بچۆ ژوورەوە" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as { phone?: string; code?: string } | null;
  const normalized = normalizeIraqPhone(body?.phone ?? "");
  const code = (body?.code ?? "").replace(/\D/g, "");

  if (!normalized || code.length !== 6) {
    return NextResponse.json({ ok: false, message: "تکایە کۆدە 6 ژمارەییەکە بە دروستی بنووسە" }, { status: 400 });
  }

  const ok = await verifyPendingOtp(clerkId, normalized.local, code);
  if (!ok) {
    return NextResponse.json({ ok: false, message: "کۆدەکە هەڵەیە یان کاتەکەی بەسەرچووە" }, { status: 400 });
  }

  return NextResponse.json({ ok: true, message: "ژمارە مۆبایلەکەت بە واتسئەپ پشتڕاست کرایەوە" });
}
