import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { searchArtworks } from "@/lib/artworks";
import { galleryHref, PAGE_SIZE, parseGalleryParams } from "@/lib/gallery";
import { requireUser } from "@/lib/session";
import ArtworkCard from "./ArtworkCard";
import GalleryToolbar, { ToolbarView } from "./GalleryToolbar";

const GRID = "grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3";
const DEFAULTS = { q: "", category: null, sort: "terbaru", page: 1 };

function GridSkeleton() {
  return (
    <div role="status" aria-label="Memuat karya" className={GRID}>
      {Array.from({ length: PAGE_SIZE }, (_, index) => (
        <div key={index} className="animate-pulse motion-reduce:animate-none">
          <div className="aspect-video rounded-2xl bg-line" />
          <div className="mt-[18px] h-[26px] w-1/2 rounded bg-line" />
          <div className="mt-3 h-7 w-2/3 rounded bg-line" />
        </div>
      ))}
    </div>
  );
}

function EmptyState({ filtered }) {
  return (
    <div className="flex flex-col items-center gap-6 rounded-2xl bg-surface px-6 py-20 text-center">
      <p className="text-lg font-semibold">{filtered ? "Karya tidak ditemukan." : "Belum ada karya."}</p>
      {!filtered && (
        <Link href="/karya/tambah" className="flex h-12 items-center gap-2 rounded-xl bg-primary px-6 font-semibold text-white shadow-sm hover:bg-primary/90">
          <Plus aria-hidden className="size-[18px]" />
          Tambah Karya
        </Link>
      )}
    </div>
  );
}

function PageLink({ href, label, children }) {
  const style = "flex size-11 items-center justify-center rounded-xl border border-line";
  if (!href) return <span aria-hidden className={`${style} text-faint`}>{children}</span>;
  return <Link href={href} aria-label={label} className={`${style} hover:bg-surface`}>{children}</Link>;
}

function Pagination({ basePath, params, pageCount }) {
  const { page } = params;
  const href = (target) => galleryHref(basePath, params, { page: target });
  return (
    <nav aria-label="Halaman" className="mt-12 flex items-center justify-center gap-4">
      <PageLink href={page > 1 && href(page - 1)} label="Halaman sebelumnya"><ChevronLeft aria-hidden className="size-5" /></PageLink>
      <p className="text-sm text-body">Halaman {page} dari {pageCount}</p>
      <PageLink href={page < pageCount && href(page + 1)} label="Halaman berikutnya"><ChevronRight aria-hidden className="size-5" /></PageLink>
    </nav>
  );
}

async function Results({ basePath, params, ownOnly }) {
  const user = await requireUser();
  const { artworks, total } = await searchArtworks(params, ownOnly ? user.id : null);

  if (!artworks.length) {
    if (params.page > 1) redirect(galleryHref(basePath, params, { page: 1 }));
    return <EmptyState filtered={Boolean(params.q || params.category)} />;
  }

  const pageCount = Math.ceil(total / PAGE_SIZE);
  return (
    <>
      <div className={GRID}>
        {artworks.map((artwork, index) => (
          <ArtworkCard key={artwork.id} artwork={artwork} isOwner={artwork.userId === user.id} preload={index === 0} />
        ))}
      </div>
      {pageCount > 1 && <Pagination basePath={basePath} params={params} pageCount={pageCount} />}
    </>
  );
}

async function ResultsFromUrl({ basePath, searchParams, ownOnly }) {
  const query = await searchParams;
  const params = parseGalleryParams((key) => [query[key]].flat()[0]);
  // key baru memunculkan kerangka lagi setiap kali filter berubah.
  return (
    <Suspense key={galleryHref("", params, { page: params.page })} fallback={<GridSkeleton />}>
      <Results basePath={basePath} params={params} ownOnly={ownOnly} />
    </Suspense>
  );
}

export default function ArtworkGallery({ title, basePath, searchParams, ownOnly = false }) {
  return (
    <>
      <Suspense fallback={<ToolbarView title={title} basePath={basePath} params={DEFAULTS} />}>
        <GalleryToolbar title={title} basePath={basePath} />
      </Suspense>
      <div className="mt-7">
        <Suspense fallback={<GridSkeleton />}>
          <ResultsFromUrl basePath={basePath} searchParams={searchParams} ownOnly={ownOnly} />
        </Suspense>
      </div>
    </>
  );
}
