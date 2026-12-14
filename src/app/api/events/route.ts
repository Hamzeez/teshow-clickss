import { NextResponse } from "next/server";
import { z } from "zod";
import { recordConversionEvent } from "@/lib/db";

const eventSchema = z.object({
  event_type: z.enum([
    "booking_cta_click",
    "service_enquiry_click",
    "whatsapp_redirect",
    "project_view",
  ]),
  service_name: z.string().max(120).optional().default(""),
  project_slug: z.string().max(120).optional().default(""),
  metadata: z.record(z.string(), z.unknown()).optional().default({}),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = eventSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid event payload" }, { status: 400 });
    }
    recordConversionEvent(
      parsed.data.event_type,
      parsed.data.service_name,
      parsed.data.project_slug,
      parsed.data.metadata
    );
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to record event" }, { status: 500 });
  }
}
