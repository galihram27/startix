// Menguji hak akses database dan Storage memakai dua akun contoh dan satu tamu.
// node --env-file=.env.local scripts/check-access.mjs
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";

const {
  NEXT_PUBLIC_SUPABASE_URL: url, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: publicKey,
  SUPABASE_SECRET_KEY: secretKey, SEED_PASSWORD: password,
} = process.env;
if (!url || !publicKey || !secretKey || !password) {
  console.error("Lengkapi .env.local sesuai .env.example.");
  process.exit(1);
}

const connect = (key) => createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const admin = connect(secretKey); // hanya untuk memeriksa hasil dan membersihkan
const guest = connect(publicKey);
const image = await readFile(new URL("../docs/seed/images/warna-pesisir.jpg", import.meta.url));
const IMAGE = { contentType: "image/jpeg" };

let failed = 0;
function report(label, ok, detail = "") {
  if (!ok) failed++;
  console.log(`${ok ? "LULUS" : "GAGAL"}  ${label}${ok || !detail ? "" : ` (${detail})`}`);
}
function must({ data, error }, label) {
  if (error) throw new Error(`${label}: ${error.message}`);
  return data;
}
// Penolakan harus karena hak akses, bukan karena galat lain seperti jaringan.
const DENIED = ["42501", "P0002"];
function denied(label, { error }) {
  report(label, DENIED.includes(error?.code), error ? `${error.code} ${error.message}` : "tidak ditolak");
}
function storageDenied(label, { error }) {
  const ok = /row-level security|unauthorized/i.test(error?.message ?? "");
  report(label, ok, error?.message ?? "tidak ditolak");
}

async function signIn(email) {
  const client = connect(publicKey);
  const { user } = must(await client.auth.signInWithPassword({ email, password }), `Masuk ${email}`);
  return { client, id: user.id };
}

const paths = [];
const artworkIds = [];
const newPath = (userId) => {
  const path = `${userId}/${randomUUID()}.jpg`;
  paths.push(path);
  return path;
};

try {
  const owner = await signIn("raka.putra@startix.test");
  const other = await signIn("alya.kirana@startix.test");

  // Pemilik
  const mainPath = newPath(owner.id);
  const thumbnailPath = newPath(owner.id);
  const mediaPath = newPath(owner.id);
  for (const path of [mainPath, thumbnailPath, mediaPath]) {
    must(await owner.client.storage.from("artworks").upload(path, image, IMAGE), "Pemilik mengunggah");
  }
  const data = {
    title: "Karya uji akses", description: "Dibuat oleh check-access.mjs.", category: "image",
    main_path: mainPath, main_original_name: "uji.jpg", main_mime: "image/jpeg", main_size: image.length,
    thumbnail_path: thumbnailPath,
  };
  const media = (path, sortOrder) => ({
    type: "image", title: "Uji", path, original_name: "uji.jpg", mime: "image/jpeg", size: image.length, sort_order: sortOrder,
  });
  const { id } = must(
    await owner.client.rpc("save_artwork", { p_id: null, p_data: data, p_add_media: [media(mediaPath, 0)] }),
    "Pemilik membuat karya",
  );
  artworkIds.push(id);
  report("Pemilik bisa mengunggah dan membuat karya", true);

  const edit = await owner.client.rpc("save_artwork", { p_id: id, p_data: { ...data, description: "Sudah diubah." } });
  report("Pemilik bisa mengubah karyanya", !edit.error, edit.error?.message);

  const snapshot = async () => JSON.stringify(
    must(await admin.from("artworks").select("*, artwork_media(*)").eq("id", id).maybeSingle(), "Baca karya uji"),
  );
  const before = await snapshot();

  // Akun lain
  const read = await other.client.from("artworks").select("id").eq("id", id);
  report("Akun lain bisa membaca karya", read.data?.length === 1, read.error?.message);

  const otherPath = newPath(other.id);
  must(await other.client.storage.from("artworks").upload(otherPath, image, IMAGE), "Akun lain mengunggah ke foldernya");
  const otherData = { ...data, title: "Diambil alih", main_path: otherPath, thumbnail_path: otherPath };

  denied("Akun lain ditolak mengubah lewat save_artwork",
    await other.client.rpc("save_artwork", { p_id: id, p_data: otherData }));
  denied("Akun lain ditolak menghapus lewat delete_artwork", await other.client.rpc("delete_artwork", { p_id: id }));

  const update = await other.client.from("artworks").update({ title: "Diambil alih" }).eq("id", id).select();
  report("Akun lain tidak bisa mengubah tabel langsung", !update.error && update.data.length === 0, update.error?.message);
  const remove = await other.client.from("artworks").delete().eq("id", id).select();
  report("Akun lain tidak bisa menghapus tabel langsung", !remove.error && remove.data.length === 0, remove.error?.message);
  const removeMedia = await other.client.from("artwork_media").delete().eq("artwork_id", id).select();
  report("Akun lain tidak bisa menghapus media", !removeMedia.error && removeMedia.data.length === 0, removeMedia.error?.message);
  denied("Akun lain ditolak menambah media",
    await other.client.from("artwork_media").insert({ ...media(otherPath, 1), artwork_id: id }));

  const forged = await other.client.from("artworks").insert({ ...otherData, user_id: owner.id }).select("id");
  if (forged.data?.[0]) artworkIds.push(forged.data[0].id);
  denied("Akun lain ditolak membuat karya atas nama pemilik", forged);
  const borrowed = await other.client.from("artworks").insert({ ...data, user_id: other.id }).select("id");
  if (borrowed.data?.[0]) artworkIds.push(borrowed.data[0].id);
  denied("Akun lain ditolak memakai berkas milik pemilik", borrowed);

  report("Karya uji tidak berubah setelah semua percobaan", before === (await snapshot()));

  // Storage
  storageDenied("Akun lain ditolak mengunggah ke folder pemilik",
    await other.client.storage.from("artworks").upload(newPath(owner.id), image, IMAGE));
  storageDenied("Akun lain ditolak menimpa berkas pemilik",
    await other.client.storage.from("artworks").upload(mainPath, image, { ...IMAGE, upsert: true }));
  await other.client.storage.from("artworks").remove([mainPath]);
  const still = await admin.storage.from("artworks").info(mainPath);
  report("Akun lain tidak bisa menghapus berkas pemilik", !still.error, still.error?.message);

  // Tamu
  for (const table of ["profiles", "artworks", "artwork_media"]) {
    denied(`Tamu ditolak membaca ${table}`, await guest.from(table).select("id").limit(1));
  }
  denied("Tamu ditolak memanggil search_artworks", await guest.rpc("search_artworks"));
  denied("Tamu ditolak memanggil save_artwork", await guest.rpc("save_artwork", { p_id: null, p_data: data }));
  denied("Tamu ditolak memanggil delete_artwork", await guest.rpc("delete_artwork", { p_id: id }));
  storageDenied("Tamu ditolak mengunggah",
    await guest.storage.from("artworks").upload(newPath(owner.id), image, IMAGE));

  // Pemilik menghapus
  const deleted = await owner.client.rpc("delete_artwork", { p_id: id });
  const returned = [...(deleted.data ?? [])].sort().join();
  report("Pemilik bisa menghapus dan menerima daftar berkasnya",
    returned === [mainPath, thumbnailPath, mediaPath].sort().join(), deleted.error?.message);
} catch (error) {
  report("Pemeriksaan berjalan sampai selesai", false, error.message);
} finally {
  // Hanya membersihkan karya dan berkas yang dibuat skrip ini.
  if (artworkIds.length) {
    const { error } = await admin.from("artworks").delete().in("id", artworkIds);
    report("Karya uji dibersihkan", !error, error?.message);
  }
  if (paths.length) {
    const { error } = await admin.storage.from("artworks").remove(paths);
    report("Berkas uji dibersihkan", !error, error?.message);
  }
}

console.log(failed ? `\n${failed} pemeriksaan gagal.` : "\nSemua pemeriksaan lulus.");
process.exitCode = failed ? 1 : 0;
