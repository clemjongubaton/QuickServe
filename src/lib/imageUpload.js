import { supabase } from "./supabase";

export const STORE_IMAGE_BUCKET = "store-images";
export const MAX_SOURCE_BYTES = 15 * 1024 * 1024;

export function fitWithin(width, height, maxSize) {
  const scale = Math.min(1, maxSize / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

export async function compressImage(file, { maxSize = 640, quality = 0.7 } = {}) {
  if (!file?.type?.startsWith("image/") || file.type === "image/svg+xml") {
    throw new Error("Choose a JPG, PNG or WebP image.");
  }
  if (file.size > MAX_SOURCE_BYTES) throw new Error("Image is too large. Choose one under 15 MB.");

  let bitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error("This image could not be read. Try a JPG, PNG or WebP file.");
  }

  const { width, height } = fitWithin(bitmap.width, bitmap.height, maxSize);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close?.();

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", quality));
  if (!blob || blob.type !== "image/webp") throw new Error("Could not compress the image in this browser.");
  return blob;
}

export async function uploadStoreImage(file, options) {
  const blob = await compressImage(file, options);
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Sign in again to upload images.");

  const path = `${user.id}/${crypto.randomUUID()}.webp`;
  const { error } = await supabase.storage.from(STORE_IMAGE_BUCKET).upload(path, blob, {
    contentType: "image/webp",
    cacheControl: "31536000",
  });
  if (error) throw new Error("Upload failed. Make sure the latest supabase-schema.sql has been run.");

  return supabase.storage.from(STORE_IMAGE_BUCKET).getPublicUrl(path).data.publicUrl;
}
