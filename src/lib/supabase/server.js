import "server-only";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { REMEMBER_COOKIE, sessionCookieOptions } from "./cookies";

// Buat klien baru untuk setiap permintaan, jangan disimpan di variabel global.
export async function createClient() {
  await connection(); // pustaka Supabase membaca jam, yang tidak boleh terjadi saat prerender
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll(cookiesToSet) {
          const remember = cookieStore.get(REMEMBER_COOKIE)?.value === "1";
          try {
            for (const { name, value, options } of cookiesToSet) {
              cookieStore.set(name, value, sessionCookieOptions(options, remember));
            }
          } catch {
            // Server Component tidak bisa menulis cookie; proxy.js yang menyegarkan sesi.
          }
        },
      },
    },
  );
}
