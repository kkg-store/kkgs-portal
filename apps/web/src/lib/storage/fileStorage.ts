export interface UploadResult {
  url: string;
  provider: "cloudinary" | "supabase" | "local-inline";
}

/**
 * Dedicated file-storage service (separate from the PostgreSQL database).
 * Supports Cloudinary (free 25GB) or Supabase Storage (free 1GB), with
 * inline data-URL fallback for local development without keys.
 */
export async function uploadReceiptFile(params: {
  fileName: string;
  mimeType: string;
  dataBase64: string;
}): Promise<UploadResult> {
  const { fileName, mimeType, dataBase64 } = params;
  const dataUri = dataBase64.startsWith("data:")
    ? dataBase64
    : `data:${mimeType};base64,${dataBase64}`;

  // 1. Cloudinary unsigned upload (separate file storage)
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET;
  if (cloudName && uploadPreset) {
    const form = new FormData();
    form.append("file", dataUri);
    form.append("upload_preset", uploadPreset);
    form.append("folder", "kkgs-receipts");
    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      { method: "POST", body: form }
    );
    if (res.ok) {
      const json = (await res.json()) as { secure_url?: string };
      if (json.secure_url) {
        return { url: json.secure_url, provider: "cloudinary" };
      }
    }
  }

  // 2. Supabase Storage (separate bucket fallback)
  const supabaseUrl =
    process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const bucket = process.env.SUPABASE_STORAGE_BUCKET || "kkgs-receipts";
  if (supabaseUrl && supabaseKey) {
    const cleanBase64 = dataBase64.replace(/^data:[^;]+;base64,/, "");
    const buffer = Buffer.from(cleanBase64, "base64");
    const objectPath = `${Date.now()}-${fileName.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const res = await fetch(
      `${supabaseUrl.replace(/\/+$/, "")}/storage/v1/object/${bucket}/${objectPath}`,
      {
        method: "POST",
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          "Content-Type": mimeType || "image/png",
        },
        body: buffer,
      }
    );
    if (res.ok) {
      return {
        url: `${supabaseUrl.replace(/\/+$/, "")}/storage/v1/object/public/${bucket}/${objectPath}`,
        provider: "supabase",
      };
    }
  }

  // 3. Local dev fallback (no external keys configured yet)
  return { url: dataUri, provider: "local-inline" };
}
