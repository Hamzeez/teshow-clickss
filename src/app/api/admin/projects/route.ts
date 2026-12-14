import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import {
  createProject,
  deleteProjectById,
  listProjects,
  updateProjectById,
} from "@/lib/db";

const imageInputSchema = z.object({
  id: z.string().optional(),
  url: z.string().min(1),
  thumbnail_url: z.string().optional().default(""),
  alt_text: z.string().max(300).optional().default(""),
  caption: z.string().max(400).optional().default(""),
  width: z.number().int().positive().optional().default(1200),
  height: z.number().int().positive().optional().default(1500),
  is_sample_plate: z.boolean().optional().default(false),
  display_order: z.number().int().optional().default(0),
});

const projectCreateSchema = z.object({
  title: z.string().min(1).max(160),
  category_id: z.string().nullable().optional().default(null),
  cover_image_url: z.string().optional().default(""),
  description: z.string().max(2000).optional().default(""),
  shoot_date: z.string().max(60).optional().default(""),
  location: z.string().max(120).optional().default(""),
  client_credit: z.string().max(160).optional().default(""),
  seo_title: z.string().max(160).optional().default(""),
  seo_description: z.string().max(320).optional().default(""),
  is_featured: z.boolean().optional().default(false),
  is_published: z.boolean().optional().default(true),
  display_order: z.number().int().optional().default(0),
  images: z.array(imageInputSchema).optional().default([]),
});

const projectUpdateSchema = projectCreateSchema.partial().extend({
  id: z.string().min(1),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({
    projects: listProjects({ onlyPublished: false, includeImages: true }),
  });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = projectCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid project payload." }, { status: 400 });
  }

  const created = createProject(parsed.data);
  revalidatePath("/");
  revalidatePath("/portfolio");
  revalidatePath(`/portfolio/${created.slug}`);
  return NextResponse.json(
    {
      id: created.id,
      slug: created.slug,
      projects: listProjects({ onlyPublished: false, includeImages: true }),
    },
    { status: 201 }
  );
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = projectUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid project update." }, { status: 400 });
  }

  const { id, ...rest } = parsed.data;
  const updated = updateProjectById(id, rest);
  if (!updated) {
    return NextResponse.json({ error: "Project not found." }, { status: 404 });
  }

  revalidatePath("/");
  revalidatePath("/portfolio");
  revalidatePath(`/portfolio/${updated.slug}`);
  return NextResponse.json({
    projects: listProjects({ onlyPublished: false, includeImages: true }),
  });
}

export async function DELETE(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Project ID required." }, { status: 400 });

  deleteProjectById(id);
  revalidatePath("/");
  revalidatePath("/portfolio");
  return NextResponse.json({
    ok: true,
    projects: listProjects({ onlyPublished: false, includeImages: true }),
  });
}
