import { isSupabaseConfigured, supabase } from "../lib/supabase";

export type StorageBucket = "avatars" | "chat-media" | "statuses";

/**
 * Uploads a local file URI (image, video, or audio) to Supabase Storage
 * and returns its public URL.
 */
export async function uploadMediaToBucket(
  bucket: StorageBucket,
  userId: string,
  localUri: string,
  ext = "jpg",
  contentType = "image/jpeg"
): Promise<string | null> {
  if (!isSupabaseConfigured) return localUri;

  try {
    const response = await fetch(localUri);
    const arrayBuffer = await response.arrayBuffer();
    const filePath = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

    const { error } = await supabase.storage
      .from(bucket)
      .upload(filePath, arrayBuffer, {
        contentType,
        upsert: true,
      });

    if (error) {
      return localUri;
    }

    const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
    return data.publicUrl || localUri;
  } catch {
    return localUri;
  }
}
