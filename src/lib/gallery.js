import { CATEGORIES } from "./categories";

export const PAGE_SIZE = 6;

export const SORTS = { terbaru: "Terbaru", terlama: "Terlama", judul: "Judul" };

const MAX_QUERY = 100;
const MAX_PAGE = 100_000;

// Nilai yang tidak dikenal kembali ke bawaan. `get` mengambil satu parameter dari URL.
export function parseGalleryParams(get) {
  // PostgreSQL menolak karakter NUL.
  const q = (get("q") ?? "").replaceAll("\0", "").trim().slice(0, MAX_QUERY);
  const category = Object.keys(CATEGORIES).find((key) => CATEGORIES[key].slug === get("kategori")) ?? null;
  const sort = Object.hasOwn(SORTS, get("urut") ?? "") ? get("urut") : "terbaru";
  const page = /^[1-9]\d*$/.test(get("page") ?? "") ? Number(get("page")) : 1;
  return { q, category, sort, page: page <= MAX_PAGE ? page : 1 };
}

// Mengubah filter selalu kembali ke halaman 1, kecuali `page` ikut diubah.
export function galleryHref(basePath, params, changes) {
  const { q, category, sort, page } = { ...params, page: 1, ...changes };
  const query = new URLSearchParams();
  if (q) query.set("q", q);
  if (category) query.set("kategori", CATEGORIES[category].slug);
  if (sort !== "terbaru") query.set("urut", sort);
  if (page > 1) query.set("page", String(page));
  return query.size ? `${basePath}?${query}` : basePath;
}
