import Image from "next/image";
import Avatar from "./Avatar";

// Panel gambar statis. Titik penanda hanya hiasan.
export default function AuthPanel({ image, title, creator, kind, activeDot }) {
  return (
    <aside className="relative hidden overflow-hidden rounded-[28px] bg-ink lg:block">
      <Image src={image} alt="" fill preload sizes="(min-width: 1024px) 48vw, 1px" className="object-cover" />
      <div className="absolute inset-0 bg-linear-to-t from-black/85 via-black/15 via-45% to-transparent" />
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 p-11 text-white">
        <div className="min-w-0">
          <p className="flex items-center gap-3.5 text-[13px] font-bold tracking-[0.14em]">
            <span className="h-0.5 w-[34px] bg-white" />
            KARYA PILIHAN
          </p>
          <p className="mt-5 text-4xl font-bold leading-tight tracking-tight xl:text-5xl">{title}</p>
          <p className="mt-4 flex items-center gap-2.5 text-[15px]">
            <Avatar name={creator} size={28} />
            {creator}
            <span aria-hidden className="mx-1 size-1 rounded-full bg-white/80" />
            {kind}
          </p>
        </div>
        <div aria-hidden className="mb-2.5 flex items-center gap-2">
          {[0, 1, 2].map((dot) => (
            <span key={dot} className={`h-[7px] rounded-full ${dot === activeDot ? "w-[26px] bg-white" : "w-[7px] bg-white/50"}`} />
          ))}
        </div>
      </div>
    </aside>
  );
}
