import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { REMEMBER_COOKIE, sessionCookieOptions } from "@/lib/supabase/cookies";

const GUEST_PAGES = ["/masuk", "/daftar", "/lupa-kata-sandi"];

export async function proxy(request) {
  const remember = request.cookies.get(REMEMBER_COOKIE)?.value === "1";
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookiesToSet, headers) {
          for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
          response = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, sessionCookieOptions(options, remember));
          }
          for (const [key, value] of Object.entries(headers ?? {})) response.headers.set(key, value);
        },
      },
    },
  );

  // Juga menyegarkan sesi yang kedaluwarsa. Jangan menaruh kode di antara klien dan baris ini.
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims);

  // Server Action memakai POST dan memeriksa penggunanya sendiri.
  if (request.method !== "GET" && request.method !== "HEAD") return response;

  const { pathname } = request.nextUrl;
  const isGuestPage = GUEST_PAGES.includes(pathname);
  let target = null;
  if (signedIn && (isGuestPage || pathname === "/")) target = "/karya";
  if (!signedIn && !isGuestPage) target = "/masuk";
  if (!target) return response;

  const redirect = NextResponse.redirect(new URL(target, request.url));
  for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
  redirect.headers.set("Cache-Control", "private, no-store");
  return redirect;
}

export const config = {
  matcher: ["/", "/masuk", "/daftar", "/lupa-kata-sandi", "/karya/:path*", "/karya-saya/:path*"],
};
