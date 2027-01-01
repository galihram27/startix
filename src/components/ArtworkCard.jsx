import Image from "next/image";
import Link from "next/link";
import { Play } from "lucide-react";
import { CATEGORIES } from "@/lib/categories";
import { formatDuration, formatShortDate } from "@/lib/format";
import ArtworkMenu from "./ArtworkMenu";
import Avatar from "./Avatar";

const BADGE = "flex h-[30px] items-center gap-2 rounded-[10px] bg-[#111827]/65 px-3 text-[13px] font-medium text-white";

export default function ArtworkCard({ artwork, isOwner, preload }) {
  const { id, title, category, creator, duration, createdAt, thumbnailUrl } = artwork;
  const { label, icon: CategoryIcon } = CATEGORIES[category];

  return (
    <article>
      {/* Tautan judul sudah cukup untuk keyboard dan pembaca layar. */}
      <Link href={`/karya/${id}`} tabIndex={-1} aria-hidden className="group relative block aspect-video overflow-hidden rounded-2xl bg-line">
        <Image
          src={thumbnailUrl}
          alt=""
          fill
          preload={preload}
          sizes="(min-width: 1392px) 426px, (min-width: 1024px) 31vw, (min-width: 640px) 47vw, 100vw"
          className="object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
        />
        <span className="absolute inset-0 bg-linear-to-t from-black/35 to-transparent to-45%" />
        {category === "video" && (
          <span className="absolute left-1/2 top-1/2 flex size-[62px] -translate-1/2 items-center justify-center rounded-full bg-white shadow-md">
            <Play className="ml-1 size-5 fill-ink text-ink" />
          </span>
        )}
        <span className={`${BADGE} absolute bottom-3.5 left-3.5`}>
          <CategoryIcon className="size-4" strokeWidth={1.75} />
          {label}
        </span>
        {duration !== null && <span className={`${BADGE} absolute bottom-3.5 right-3.5`}>{formatDuration(duration)}</span>}
      </Link>
      <div className="mt-[18px] flex items-start justify-between gap-3">
        <h2 className="min-w-0 text-lg font-bold leading-[26px] tracking-tight">
          <Link href={`/karya/${id}`} className="line-clamp-2 break-words hover:text-primary">
            {title}
            <span className="sr-only">, {label}</span>
          </Link>
        </h2>
        <ArtworkMenu id={id} title={title} isOwner={isOwner} />
      </div>
      <p className="mt-3 flex items-center gap-2.5 text-sm text-muted">
        <Avatar name={creator} size={28} />
        <span className="truncate">{creator}</span>
        <span aria-hidden className="size-1 shrink-0 rounded-full bg-faint" />
        <time dateTime={createdAt} className="shrink-0">{formatShortDate(createdAt)}</time>
      </p>
    </article>
  );
}
