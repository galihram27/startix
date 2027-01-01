import "server-only";
import { createClient } from "@/lib/supabase/server";
import { PAGE_SIZE } from "./gallery";

export async function searchArtworks({ q, category, sort, page }, ownerId = null) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("search_artworks", {
    p_q: q || null,
    p_category: category,
    p_sort: sort,
    p_owner: ownerId,
    p_page: page,
    p_size: PAGE_SIZE,
  });
  if (error) throw new Error(`Galeri gagal dibaca: ${error.message}`);

  const bucket = supabase.storage.from("artworks");
  return {
    total: data[0]?.total_count ?? 0,
    artworks: data.map((row) => ({
      id: row.id,
      userId: row.user_id,
      creator: row.creator_name,
      title: row.title,
      category: row.category,
      duration: row.main_duration,
      createdAt: row.created_at,
      thumbnailUrl: bucket.getPublicUrl(row.thumbnail_path).data.publicUrl,
    })),
  };
}
