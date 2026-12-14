import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import {
  createService,
  deleteServiceById,
  listServices,
  updateServiceById,
} from "@/lib/db";

const serviceSchema = z.object({
  name: z.string().min(1).max(120),
  description: z.string().max(1000).optional().default(""),
  expect_text: z.string().max(1000).optional().default(""),
  deliverables: z.string().max(1000).optional().default(""),
  price_label: z.string().max(160).optional().default("Contact us for a personalised quote."),
  image_url: z.string().optional().default(""),
  whatsapp_template: z.string().max(600).optional().default(""),
  display_order: z.number().int().optional().default(0),
  is_published: z.boolean().optional().default(true),
});

const updateSchema = serviceSchema.partial().extend({ id: z.string().min(1) });

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ services: listServices(false) });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = serviceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid service data." }, { status: 400 });
  }

  const created = createService(parsed.data);
  revalidatePath("/");
  revalidatePath("/services");
  return NextResponse.json(
    { id: created.id, services: listServices(false) },
    { status: 201 }
  );
}

export async function PATCH(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid service update." }, { status: 400 });
  }

  const { id, ...rest } = parsed.data;
  const updated = updateServiceById(id, rest);
  if (!updated) return NextResponse.json({ error: "Service not found." }, { status: 404 });

  revalidatePath("/");
  revalidatePath("/services");
  return NextResponse.json({ services: listServices(false) });
}

export async function DELETE(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Service ID required." }, { status: 400 });

  deleteServiceById(id);
  revalidatePath("/");
  revalidatePath("/services");
  return NextResponse.json({ ok: true, services: listServices(false) });
}
