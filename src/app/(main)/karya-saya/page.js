import ArtworkGallery from "@/components/ArtworkGallery";

export const metadata = { title: "Karya Saya" };

export default function MyArtworksPage({ searchParams }) {
  return <ArtworkGallery title="Karya Saya" basePath="/karya-saya" searchParams={searchParams} ownOnly />;
}
