import { AudioLines, Box, Image as ImageIcon, Video } from "lucide-react";

// `slug` dipakai di URL, kuncinya sama dengan nilai kolom artworks.category.
export const CATEGORIES = {
  video: { slug: "video", label: "Video", icon: Video },
  image: { slug: "gambar", label: "Gambar", icon: ImageIcon },
  audio: { slug: "audio", label: "Audio", icon: AudioLines },
  animation: { slug: "animasi", label: "Animasi", icon: Box },
};
