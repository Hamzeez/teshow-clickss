import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { getSiteSettings, updateSiteSettings } from "@/lib/db";

const settingsPatchSchema = z.object({
  brand_name: z.string().max(120).optional(),
  logo_url: z.string().max(500).optional(),
  whatsapp_number: z.string().max(40).optional(),
  instagram_url: z.string().max(300).optional(),
  tiktok_url: z.string().max(300).optional(),
  business_email: z.string().max(160).optional(),
  location_text: z.string().max(160).optional(),
  hero_headline: z.string().max(240).optional(),
  hero_subheadline: z.string().max(600).optional(),
  hero_video_url: z.string().max(500).optional(),
  hero_poster_url: z.string().max(500).optional(),
  about_headline: z.string().max(240).optional(),
  about_body: z.string().max(4000).optional(),
  about_philosophy: z.string().max(2000).optional(),
  about_image_url: z.string().max(500).optional(),
  booking_headline: z.string().max(240).optional(),
  booking_subheadline: z.string().max(600).optional(),
  footer_tagline: z.string().max(400).optional(),
  seo_title: z.string().max(160).optional(),
  seo_description: z.string().max(320).optional(),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ settings: getSiteSettings() });
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = settingsPatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid settings data." }, { status: 400 });
  }

  const updated = updateSiteSettings(parsed.data);
  revalidatePath("/", "layout");
  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/services");
  revalidatePath("/contact");
  revalidatePath("/portfolio");
  return NextResponse.json({ settings: updated });
}
