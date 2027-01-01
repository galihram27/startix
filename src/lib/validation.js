const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_PASSWORD_BYTES = 72; // batas bcrypt di Supabase Auth

// Dihitung per karakter Unicode, sama dengan char_length() di PostgreSQL.
const length = (text) => [...text].length;

export function validateSignUp({ name, email, password, confirmation }) {
  const errors = {};
  if (length(name) < 3 || length(name) > 100) errors.name = "Nama harus 3 sampai 100 karakter.";
  if (!EMAIL.test(email)) errors.email = "Masukkan email yang valid.";
  if (length(password) < 8) errors.password = "Kata sandi minimal 8 karakter.";
  else if (new TextEncoder().encode(password).length > MAX_PASSWORD_BYTES) errors.password = "Kata sandi terlalu panjang.";
  if (!confirmation) errors.confirmation = "Ulangi kata sandi.";
  else if (confirmation !== password) errors.confirmation = "Konfirmasi kata sandi tidak sama.";
  return errors;
}

export function validateSignIn({ email, password }) {
  const errors = {};
  if (!EMAIL.test(email)) errors.email = "Masukkan email yang valid.";
  if (!password) errors.password = "Masukkan kata sandi.";
  return errors;
}
