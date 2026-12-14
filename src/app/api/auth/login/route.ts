import { NextResponse } from "next/server";
import { z } from "zod";
import {
  checkRateLimit,
  setAdminSessionCookie,
  verifyPassword,
} from "@/lib/auth";
import { findAdminByEmail, touchAdminLogin } from "@/lib/db";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export async function POST(request: Request) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "local";
    const rl = checkRateLimit(`login:${ip}`, 10, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Too many login attempts. Try again in ${rl.retryAfterSec}s.` },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid email and password." },
        { status: 400 }
      );
    }

    const admin = findAdminByEmail(parsed.data.email);
    if (!admin || !verifyPassword(parsed.data.password, admin.password_hash)) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    touchAdminLogin(admin.id);
    await setAdminSessionCookie({
      id: admin.id,
      email: admin.email,
      name: admin.name,
      role: admin.role,
      last_login_at: new Date().toISOString(),
    });

    return NextResponse.json({
      user: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        role: admin.role,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Authentication failed." },
      { status: 500 }
    );
  }
}
