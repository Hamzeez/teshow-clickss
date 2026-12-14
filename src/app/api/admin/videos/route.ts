import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import {
  createVideo,
  deleteVideoById,
  listVideos,
  updateSiteSettings,
  updateVideoById,
} from "@/lib/db";

const videoSchema = z.object({
  title: z.string().min(1).max(140),
  description: z.string().max(600).optional().default(""),
  video_url: z.string().min(1).max(500),
  poster_url: z.string().max(500).optional().default(""),
  project_id: z.string().nullable().optional().default(null),
  placement: z.enum(["hero", "bts", "project"]).optional().default("bts"),
  is_active: z.boolean().optional().default(true),
  display_order: z.number().int().optional().default(0),
  set_as_homepage_hero: z.boolean().optional().default(false),
});

const updateSchema = videoSchema.partial().extend({ id: z.string().min(1) });

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ videos: listVideos(false) });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = videoSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid video payload." }, { status: 400 });
  }

  const created = createVideo(parsed.data);
  if (parsed.data.set_as_homepage_hero || parsed.data.placement === "hero") {
    updateSiteSettings({
      hero_video_url: parsed.data.video_url,
      ...(parsed.data.poster_url ? { hero_poster_url: parsed.data.poster_url } : {}),
    });
  }

  revalidatePath("/");
  revalidatePath("/portfolio");
  return NextResponse.json(
    { id: created.id, videos: listVideos(false) },
    { status: 201 }
  );
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid video update." }, { status: 400 });
  }

  const { id, set_as_homepage_hero, ...rest } = parsed.data;
  const updated = updateVideoById(id, rest);
  if (!updated) return NextResponse.json({ error: "Video not found." }, { status: 404 });

  if (set_as_homepage_hero) {
    updateSiteSettings({
      hero_video_url: updated.video_url,
      ...(updated.poster_url ? { hero_poster_url: updated.poster_url } : {}),
    });
  }

  revalidatePath("/");
  revalidatePath("/portfolio");
  return NextResponse.json({ videos: listVideos(false) });
}

export async function DELETE(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Video ID required." }, { status: 400 });

  deleteVideoById(id);
  revalidatePath("/");
  revalidatePath("/portfolio");
  return NextResponse.json({ ok: true, videos: listVideos(false) });
}
