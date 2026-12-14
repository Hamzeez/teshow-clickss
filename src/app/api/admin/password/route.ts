import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession, hashPassword, verifyPassword } from "@/lib/auth";
import { findAdminByEmail, updateAdminPasswordHash } from "@/lib/db";

const schema = z.object({
  currentPassword: z.string().min(6),
  newPassword: z.string().min(8).max(128),
});

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "New password must be at least 8 characters." },
      { status: 400 }
    );
  }

  const admin = findAdminByEmail(session.email);
  if (!admin || !verifyPassword(parsed.data.currentPassword, admin.password_hash)) {
    return NextResponse.json(
      { error: "Current password is incorrect." },
      { status: 400 }
    );
  }

  updateAdminPasswordHash(admin.id, hashPassword(parsed.data.newPassword));
  return NextResponse.json({ ok: true });
}
