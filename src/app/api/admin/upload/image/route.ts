import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { processAndStoreImage } from "@/lib/storage";

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const files = formData.getAll("files").filter((f): f is File => f instanceof File);
    const singleFile = formData.get("file");
    if (singleFile instanceof File) files.push(singleFile);

    if (files.length === 0) {
      return NextResponse.json(
        { error: "No image files provided." },
        { status: 400 }
      );
    }

    const uploaded = [];
    for (const file of files) {
      const result = await processAndStoreImage(file);
      uploaded.push({
        originalName: file.name,
        ...result,
      });
    }

    return NextResponse.json({ uploaded });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Image upload failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
