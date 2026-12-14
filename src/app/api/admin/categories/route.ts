import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import {
  createCategory,
  deleteCategoryById,
  listCategories,
  updateCategory,
} from "@/lib/db";

const createSchema = z.object({
  name: z.string().min(1).max(80),
  description: z.string().max(400).optional().default(""),
  cover_image_url: z.string().max(500).optional().default(""),
  display_order: z.number().int().optional().default(0),
  is_published: z.boolean().optional().default(true),
});

const updateSchema = createSchema.partial().extend({
  id: z.string().min(1),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ categories: listCategories(false) });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid category data." }, { status: 400 });
  }

  const created = createCategory(parsed.data);
  revalidatePath("/");
  revalidatePath("/portfolio");
  return NextResponse.json(
    { id: created.id, slug: created.slug, categories: listCategories(false) },
    { status: 201 }
  );
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid category update." }, { status: 400 });
  }

  const { id, ...rest } = parsed.data;
  const updated = updateCategory(id, rest);
  if (!updated) {
    return NextResponse.json({ error: "Category not found." }, { status: 404 });
  }

  revalidatePath("/");
  revalidatePath("/portfolio");
  return NextResponse.json({ categories: listCategories(false) });
}

export async function DELETE(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Category ID required." }, { status: 400 });

  const res = deleteCategoryById(id, searchParams.get("force") === "true");
  if (!res.ok) {
    return NextResponse.json(
      {
        error: `This category has ${res.linkedCount} project(s). Reassign them or confirm deletion to detach them.`,
        linkedCount: res.linkedCount,
      },
      { status: 409 }
    );
  }

  revalidatePath("/");
  revalidatePath("/portfolio");
  return NextResponse.json({ ok: true, categories: listCategories(false) });
}
