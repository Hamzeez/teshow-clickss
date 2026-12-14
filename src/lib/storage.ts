import crypto from "crypto";
import { createClient } from "@supabase/supabase-js";

const ALLOWED_IMAGE_MIMES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

const ALLOWED_VIDEO_MIMES = new Set(["video/mp4", "video/webm"]);

export const MAX_IMAGE_BYTES = 15 * 1024 * 1024; // 15 MB
export const MAX_VIDEO_BYTES = 80 * 1024 * 1024; // 80 MB

export interface UploadedImageResult {
  url: string;
  thumbnailUrl: string;
  width: number;
  height: number;
  sizeBytes: number;
}

export interface UploadedVideoResult {
  url: string;
  sizeBytes: number;
}

function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

export function isSupabaseStorageConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
  );
}

export async function processAndStoreImage(
  file: File
): Promise<UploadedImageResult> {
  if (!ALLOWED_IMAGE_MIMES.has(file.type)) {
    throw new Error(
      "Unsupported image format. Please upload JPG, JPEG, PNG, or WebP."
    );
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error("Image exceeds the 15 MB upload limit.");
  }

  const rawBuffer = Buffer.from(await file.arrayBuffer());
  const id = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}`;
  const ext =
    file.type === "image/png"
      ? "png"
      : file.type === "image/webp"
      ? "webp"
      : "jpg";
  const filename = `${id}.${ext}`;

  const supabase = getSupabaseAdmin();
  if (supabase) {
    const bucket = process.env.SUPABASE_STORAGE_BUCKET || "portfolio-media";
    const res = await supabase.storage
      .from(bucket)
      .upload(`images/${filename}`, rawBuffer, {
        contentType: file.type,
        upsert: false,
      });

    if (res.error) throw new Error(res.error.message);

    const { data: pub } = supabase.storage
      .from(bucket)
      .getPublicUrl(`images/${filename}`);

    return {
      url: pub.publicUrl,
      thumbnailUrl: pub.publicUrl,
      width: 1200,
      height: 1500,
      sizeBytes: rawBuffer.length,
    };
  }

  // Edge / Cloudflare Workers fallback when Supabase Storage is not yet attached
  const dataUrl = `data:${file.type};base64,${rawBuffer.toString("base64")}`;
  return {
    url: dataUrl,
    thumbnailUrl: dataUrl,
    width: 1200,
    height: 1500,
    sizeBytes: rawBuffer.length,
  };
}

export async function processAndStoreVideo(
  file: File
): Promise<UploadedVideoResult> {
  if (!ALLOWED_VIDEO_MIMES.has(file.type)) {
    throw new Error("Unsupported video format. Please upload MP4 or WebM.");
  }
  if (file.size > MAX_VIDEO_BYTES) {
    throw new Error("Video exceeds the 80 MB upload limit.");
  }

  const ext = file.type === "video/webm" ? "webm" : "mp4";
  const id = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}`;
  const filename = `${id}.${ext}`;
  const rawBuffer = Buffer.from(await file.arrayBuffer());

  const supabase = getSupabaseAdmin();
  if (supabase) {
    const bucket = process.env.SUPABASE_STORAGE_BUCKET || "portfolio-media";
    const res = await supabase.storage
      .from(bucket)
      .upload(`videos/${filename}`, rawBuffer, {
        contentType: file.type,
        upsert: false,
      });
    if (res.error) throw new Error(res.error.message);
    const { data } = supabase.storage
      .from(bucket)
      .getPublicUrl(`videos/${filename}`);
    return { url: data.publicUrl, sizeBytes: rawBuffer.length };
  }

  throw new Error(
    "To upload new videos in production on Cloudflare Workers, configure NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Wrangler secrets (see SETUP_AND_ADMIN_GUIDE.md)."
  );
}
