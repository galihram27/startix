import { createBrowserClient, parseCookieHeader, serializeCookieHeader } from "@supabase/ssr";
import { REMEMBER_COOKIE, sessionCookieOptions } from "./cookies";

const readCookies = () => parseCookieHeader(document.cookie);

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll: readCookies,
        setAll(cookiesToSet) {
          const remember = readCookies().some((c) => c.name === REMEMBER_COOKIE && c.value === "1");
          for (const { name, value, options } of cookiesToSet) {
            document.cookie = serializeCookieHeader(name, value, sessionCookieOptions(options, remember));
          }
        },
      },
    },
  );
}
