import type { SupabaseClient } from '@supabase/supabase-js';

/** Removes uploaded files by their public URLs. Best effort: never throws. */
export async function removeUploadedFiles(
  supabase: SupabaseClient,
  urls: (string | null | undefined)[]
) {
  const groups = new Map<string, string[]>();
  for (const url of new Set(urls)) {
    const match = url?.match(/\/storage\/v1\/object\/public\/([^/]+)\/([^?]+)/);
    if (!match) continue;
    groups.set(match[1], [...(groups.get(match[1]) || []), decodeURIComponent(match[2])]);
  }
  await Promise.allSettled(
    [...groups].map(([bucket, paths]) => supabase.storage.from(bucket).remove(paths))
  );
}
