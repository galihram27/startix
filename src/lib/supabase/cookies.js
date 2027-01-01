// Pilihan "Ingat saya" disimpan di cookie ini dan dibaca klien browser, klien server, dan proxy.
export const REMEMBER_COOKIE = "startix-ingat";

const REMEMBER_MAX_AGE = 400 * 24 * 60 * 60; // batas maksimal browser

export function rememberCookieOptions(remember) {
  return { path: "/", sameSite: "lax", ...(remember && { maxAge: REMEMBER_MAX_AGE }) };
}

// Tanpa "Ingat saya", cookie sesi tidak diberi masa berlaku sehingga hilang saat browser ditutup.
// maxAge 0 dipertahankan karena artinya cookie dihapus.
export function sessionCookieOptions(options, remember) {
  if (remember || options?.maxAge === 0) return options;
  const sessionOnly = { ...options };
  delete sessionOnly.maxAge;
  delete sessionOnly.expires;
  return sessionOnly;
}
