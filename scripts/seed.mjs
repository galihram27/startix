// Mengisi data contoh. Aman dijalankan ulang: karya contoh dikembalikan ke isi semula.
// node --env-file=.env.local scripts/seed.mjs
import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

const { NEXT_PUBLIC_SUPABASE_URL: url, SUPABASE_SECRET_KEY: secretKey, SEED_PASSWORD: password } = process.env;
if (!url || !secretKey || !password) {
  console.error("Isi NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY, dan SEED_PASSWORD di .env.local.");
  process.exit(1);
}

const db = createClient(url, secretKey, { auth: { persistSession: false, autoRefreshToken: false } });
const bucket = db.storage.from("artworks");
const SEED_DIR = fileURLToPath(new URL("../docs/seed/", import.meta.url));

const MIME = {
  ".mp4": "video/mp4", ".mov": "video/quicktime", ".jpg": "image/jpeg", ".png": "image/png",
  ".webp": "image/webp", ".gif": "image/gif", ".mp3": "audio/mpeg", ".wav": "audio/wav", ".m4a": "audio/mp4",
};
const EXTENSIONS = {
  video: [".mp4", ".mov"],
  audio: [".mp3", ".wav", ".m4a"],
  animation: [".gif", ".webp", ".mp4"],
};

const ARTWORKS = [
  {
    slug: "jejak-pagi-di-bromo", title: "Jejak Pagi di Bromo", creator: "Raka Putra",
    category: "video", duration: 204, date: "2026-12-18",
    description: "Sebelum matahari terbit, sebuah jip merah melintasi lautan pasir Bromo. Dari balik kemudi, Pak Joko bercerita tentang jalan yang ia lalui setiap pagi selama dua puluh tahun.",
    media: [
      { type: "audio", title: "Suara Kaldera", slug: "suara-kaldera", duration: 48 },
      { type: "image", title: "Foto perjalanan", image: "foto-perjalanan-1.jpg", sort_order: 0 },
      { type: "image", title: "Foto perjalanan", image: "foto-perjalanan-2.jpg", sort_order: 1 },
      { type: "image", title: "Foto perjalanan", image: "foto-perjalanan-3.jpg", sort_order: 2 },
      { type: "animation", title: "Lintasan Jip", slug: "lintasan-jip", duration: 8 },
    ],
  },
  {
    slug: "warna-pesisir", title: "Warna Pesisir", creator: "Alya Kirana",
    category: "image", duration: null, date: "2026-12-17",
    description: "Garis pantai memisahkan biru laut dan hijau perbukitan. Foto ini merekam pertemuan keduanya saat kabut mulai menipis.",
  },
  {
    slug: "satu-lagu-terakhir", title: "Satu Lagu Terakhir", creator: "Dimas Arya",
    category: "video", duration: 252, date: "2026-12-16",
    description: "Sebuah gitar tua dimainkan untuk terakhir kali sebelum berpindah tangan. Film pendek tentang perpisahan dan lagu yang tertinggal.",
  },
  {
    slug: "petualangan-miko", title: "Petualangan Miko", creator: "Hana Fitri",
    category: "animation", duration: 78, date: "2026-12-15",
    description: "Miko tersesat di hutan dan mengikuti suara air terjun untuk menemukan jalan pulang.",
  },
  {
    slug: "frekuensi-biru", title: "Frekuensi Biru", creator: "Bayu Sena",
    category: "audio", duration: 166, date: "2026-12-13",
    description: "Komposisi ambien yang tenang untuk menemani malam. Paling pas didengarkan dengan headphone.",
  },
  {
    slug: "ruang-dan-rona", title: "Ruang dan Rona", creator: "Kirana Dewi",
    category: "image", duration: null, date: "2026-12-12",
    description: "Warna bata dan garis balkon sebuah bangunan di sudut kota. Bagian dari seri foto tentang ruang yang sering terlewat.",
  },
  {
    slug: "dari-tanah-lewat-tangan", title: "Dari Tanah, Lewat Tangan", creator: "Nadia Ayu",
    category: "video", duration: 332, date: "2026-12-11",
    description: "Segumpal tanah liat perlahan berubah bentuk di atas meja putar. Film pendek tentang kesabaran seorang perajin gerabah.",
  },
];

const uploaded = new Set();

function check({ data, error }, label) {
  if (error) throw new Error(`${label}: ${error.message}`);
  return data;
}

// Dimensi dibaca dari penanda SOF pada berkas JPEG.
function jpegSize(buffer) {
  let i = 2;
  while (i + 9 < buffer.length && buffer[i] === 0xff) {
    const marker = buffer[i + 1];
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return { width: buffer.readUInt16BE(i + 7), height: buffer.readUInt16BE(i + 5) };
    }
    i += 2 + buffer.readUInt16BE(i + 2);
  }
  return { width: null, height: null };
}

// Nama objek berasal dari isi berkas, sehingga menjalankan ulang tidak menggandakan berkas.
// `role` memastikan berkas utama dan thumbnail tidak berbagi satu objek.
async function upload(userId, role, file, name) {
  const ext = extname(name).toLowerCase();
  const h = createHash("sha256").update(`${userId}/${role}/`).update(file).digest("hex");
  const path = `${userId}/${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20, 32)}${ext}`;
  check(await bucket.upload(path, file, { contentType: MIME[ext], upsert: true }), `Unggah ${name}`);
  uploaded.add(path);
  return { path, name, mime: MIME[ext], size: file.length };
}

const mediaFiles = await readdir(join(SEED_DIR, "media")).catch(() => []);
function findMedia(slug, type) {
  return mediaFiles.find((f) => EXTENSIONS[type].some((ext) => f.toLowerCase() === slug + ext));
}

async function listUsers() {
  const users = [];
  for (let page = 1; ; page++) {
    const batch = check(await db.auth.admin.listUsers({ page, perPage: 1000 }), "Baca akun").users;
    users.push(...batch);
    if (batch.length < 1000) return users;
  }
}

async function ensureUser(users, name) {
  const email = `${name.toLowerCase().replaceAll(" ", ".")}@startix.test`;
  const existing = users.find((u) => u.email === email);
  if (existing) {
    check(await db.auth.admin.updateUserById(existing.id, { password }), `Perbarui akun ${email}`);
    return existing.id;
  }
  const data = check(
    await db.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { name } }),
    `Buat akun ${email}`,
  );
  return data.user.id;
}

async function seedArtwork(item, userId) {
  const createdAt = `${item.date}T02:00:00+00:00`; // 09.00 WIB
  const image = await readFile(join(SEED_DIR, "images", `${item.slug}.jpg`));
  const thumbnail = await upload(userId, "thumbnail", image, `${item.slug}.jpg`);

  // Tanggal dipakai sebagai penanda karena judul bisa berubah lewat edit.
  const old = check(
    await db.from("artworks").select("*, artwork_media(path)")
      .eq("user_id", userId).eq("created_at", createdAt).maybeSingle(),
    `Baca ${item.title}`,
  );

  const row = {
    user_id: userId, created_at: createdAt, title: item.title, description: item.description,
    category: item.category, main_duration: item.duration, thumbnail_path: thumbnail.path,
    main_path: null, main_original_name: null, main_mime: null, main_size: null, main_width: null, main_height: null,
  };
  const mainName = item.category === "image" ? `${item.slug}.jpg` : findMedia(item.slug, item.category);
  if (mainName) {
    const file = item.category === "image" ? image : await readFile(join(SEED_DIR, "media", mainName));
    const main = await upload(userId, "main", file, mainName);
    const size = item.category === "image" ? jpegSize(file) : { width: null, height: null };
    Object.assign(row, {
      main_path: main.path, main_original_name: main.name, main_mime: main.mime, main_size: main.size,
      main_width: size.width, main_height: size.height,
    });
  } else if (old?.main_path && old.category === item.category) {
    // Berkas contoh tidak ada di komputer ini: pertahankan yang sudah tersimpan.
    for (const key of Object.keys(row)) if (key.startsWith("main_")) row[key] = old[key];
  }

  const media = [];
  for (const m of item.media ?? []) {
    const name = m.image ?? findMedia(m.slug, m.type);
    if (!name) continue;
    const file = await readFile(join(SEED_DIR, m.image ? "images" : "media", name));
    const saved = await upload(userId, `${m.type}-${m.sort_order ?? 0}`, file, name);
    media.push({
      type: m.type, title: m.title, path: saved.path, original_name: saved.name, mime: saved.mime,
      size: saved.size, duration: m.duration ?? null, sort_order: m.sort_order ?? 0,
    });
  }

  const query = old
    ? db.from("artworks").update(row).eq("id", old.id)
    : db.from("artworks").insert(row);
  const { id } = check(await query.select("id").single(), `Simpan ${item.title}`);
  check(await db.from("artwork_media").delete().eq("artwork_id", id), `Kosongkan media ${item.title}`);
  if (media.length) {
    check(await db.from("artwork_media").insert(media.map((m) => ({ ...m, artwork_id: id }))), `Media ${item.title}`);
  }

  const stale = old
    ? [old.main_path, old.thumbnail_path, ...old.artwork_media.map((m) => m.path)]
        .filter((p) => p && p !== row.main_path && !uploaded.has(p))
    : [];
  if (stale.length) check(await bucket.remove(stale), `Hapus berkas lama ${item.title}`);

  console.log(`${old ? "Dipulihkan" : "Dibuat"}: ${item.title}${row.main_path ? "" : " (tanpa berkas utama)"}, ${media.length} media pendukung`);
}

const users = await listUsers();
// Tiap karya milik kreator berbeda, jadi aman dikerjakan bersamaan.
await Promise.all(ARTWORKS.map(async (item) => seedArtwork(item, await ensureUser(users, item.creator))));

for (const table of ["profiles", "artworks", "artwork_media"]) {
  const { count, error } = await db.from(table).select("*", { count: "exact", head: true });
  if (error) throw new Error(`Hitung ${table}: ${error.message}`);
  console.log(`${table}: ${count}`);
}
