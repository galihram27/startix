"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { REMEMBER_COOKIE, rememberCookieOptions } from "@/lib/supabase/cookies";
import { validateSignIn, validateSignUp } from "@/lib/validation";

const RATE_LIMITED = "Terlalu banyak percobaan. Coba lagi nanti.";
const UNAVAILABLE = "Layanan sedang bermasalah. Coba lagi nanti.";

const text = (formData, key) => String(formData.get(key) ?? "");

async function saveRemember(remember) {
  const cookieStore = await cookies();
  cookieStore.set(REMEMBER_COOKIE, remember ? "1" : "0", rememberCookieOptions(remember));
}

export async function signUp(_state, formData) {
  const name = text(formData, "name").trim();
  const email = text(formData, "email").trim();
  const password = text(formData, "password");
  const values = { name, email };

  const errors = validateSignUp({ name, email, password, confirmation: text(formData, "confirmation") });
  if (Object.keys(errors).length) return { values, errors };

  await saveRemember(false);
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { name } } });

  if (error) {
    if (error.status === 429) return { values, message: RATE_LIMITED };
    switch (error.code) {
      case "user_already_exists":
      case "email_exists":
        return { values, errors: { email: "Email sudah terdaftar." } };
      case "email_address_invalid":
        return { values, errors: { email: "Masukkan email yang valid." } };
      case "weak_password":
        return { values, errors: { password: "Kata sandi terlalu lemah. Gunakan kata sandi lain." } };
      default:
        console.error("Daftar gagal:", error.code, error.message);
        return { values, message: UNAVAILABLE };
    }
  }
  if (!data.session) {
    console.error("Daftar tidak menghasilkan sesi. Pastikan Confirm email dimatikan di Supabase.");
    return { values, message: UNAVAILABLE };
  }
  redirect("/karya");
}

export async function signIn(_state, formData) {
  const email = text(formData, "email").trim();
  const password = text(formData, "password");
  const remember = formData.get("remember") === "on";
  const values = { email, remember };

  const errors = validateSignIn({ email, password });
  if (Object.keys(errors).length) return { values, errors };

  await saveRemember(remember);
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    if (error.status === 429) return { values, message: RATE_LIMITED };
    if (error.status >= 400 && error.status < 500) return { values, message: "Email atau kata sandi salah." };
    console.error("Masuk gagal:", error.code, error.message);
    return { values, message: UNAVAILABLE };
  }
  redirect("/karya");
}

export async function signOut() {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut({ scope: "local" });
  if (error) console.error("Keluar gagal:", error.code, error.message);
  (await cookies()).delete(REMEMBER_COOKIE);
  redirect("/masuk");
}
