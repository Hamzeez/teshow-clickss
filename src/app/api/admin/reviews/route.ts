import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import {
  createReview,
  deleteReviewById,
  listReviews,
  updateReviewById,
} from "@/lib/db";

const createSchema = z.object({
  label: z.string().min(1).max(120),
  image_url: z.string().min(1),
  alt_text: z.string().max(300).optional().default(""),
  display_order: z.number().int().optional().default(0),
  is_published: z.boolean().optional().default(true),
});

const updateSchema = createSchema.partial().extend({
  id: z.string().min(1),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ reviews: listReviews(false) });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please provide a label and review screenshot image." },
      { status: 400 }
    );
  }

  const created = createReview(parsed.data);
  revalidatePath("/");
  return NextResponse.json(
    { id: created.id, reviews: listReviews(false) },
    { status: 201 }
  );
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid review update." }, { status: 400 });
  }

  const { id, ...rest } = parsed.data;
  const updated = updateReviewById(id, rest);
  if (!updated) {
    return NextResponse.json({ error: "Review not found." }, { status: 404 });
  }

  revalidatePath("/");
  return NextResponse.json({ reviews: listReviews(false) });
}

export async function DELETE(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Review ID required." }, { status: 400 });
  }

  deleteReviewById(id);
  revalidatePath("/");
  return NextResponse.json({ ok: true, reviews: listReviews(false) });
}
