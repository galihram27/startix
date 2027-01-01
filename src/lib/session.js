import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Panggil di dalam <Suspense>, karena membaca cookie permintaan.
export const requireUser = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const id = data?.claims?.sub;
  if (!id) redirect("/masuk");

  const { data: profile, error } = await supabase.from("profiles").select("name").eq("id", id).maybeSingle();
  if (error) throw new Error(`Profil gagal dibaca: ${error.message}`);
  return { id, name: profile?.name ?? "Pengguna" };
});
