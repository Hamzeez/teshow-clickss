import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { processAndStoreVideo } from "@/lib/storage";

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "No video file provided." },
        { status: 400 }
      );
    }
    const result = await processAndStoreVideo(file);
    return NextResponse.json({ uploaded: result });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Video upload failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
