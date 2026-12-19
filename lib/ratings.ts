import type { SupabaseClient } from '@supabase/supabase-js';

export type ProRating = { average: number; count: number };

/** Average rating per pro, from real client reviews only. Pros without reviews are absent. */
export async function getProRatings(
  supabase: SupabaseClient,
  proIds: string[]
): Promise<Map<string, ProRating>> {
  const ratings = new Map<string, ProRating>();
  if (proIds.length === 0) return ratings;

  const { data } = await supabase.from('reviews').select('pro_id, rating').in('pro_id', proIds);

  for (const { pro_id, rating } of (data || []) as { pro_id: string; rating: number }[]) {
    const prev = ratings.get(pro_id) || { average: 0, count: 0 };
    const count = prev.count + 1;
    ratings.set(pro_id, { average: (prev.average * prev.count + rating) / count, count });
  }
  return ratings;
}
