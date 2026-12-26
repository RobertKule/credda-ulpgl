"use server";

import { uploadFile as uploadToSupabase } from "@/lib/storage";
import { requireRole, EDITOR_ROLES } from "@/lib/authz";
import { readUpload } from "@/lib/upload-validation";

export async function uploadFileAction(formData: FormData): Promise<{ url?: string; error?: string }> {
  try {
    await requireRole(EDITOR_ROLES);
    const file = await readUpload(formData.get("file"), ["image", "video"]);
    const url = await uploadToSupabase(file.buffer, file.fileName, file.mimeType, "gallery");
    return { url };
  } catch (error: unknown) {
    return { error: error instanceof Error ? error.message : "Erreur de téléchargement" };
  }
}
