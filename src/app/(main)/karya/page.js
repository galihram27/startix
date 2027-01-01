import ArtworkGallery from "@/components/ArtworkGallery";

export const metadata = { title: "Eksplorasi Karya" };

export default function ExplorePage({ searchParams }) {
  return <ArtworkGallery title="Eksplorasi Karya" basePath="/karya" searchParams={searchParams} />;
}
