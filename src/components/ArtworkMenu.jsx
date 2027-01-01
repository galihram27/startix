"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Ellipsis, Eye, Pencil } from "lucide-react";
import { useDismiss } from "@/lib/useDismiss";

const ITEM = "flex h-11 items-center gap-2.5 rounded-lg px-3 font-medium hover:bg-surface";

export default function ArtworkMenu({ id, title, isOwner }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  useDismiss(open, setOpen, rootRef, triggerRef);

  return (
    <div ref={rootRef} className="relative -my-2 -mr-1.5 shrink-0">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label={`Menu ${title}`}
        className="flex size-10 items-center justify-center rounded-lg text-muted hover:bg-surface hover:text-ink"
      >
        <Ellipsis aria-hidden className="size-5" />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-10 mt-1 w-44 rounded-xl border border-line bg-white p-1.5 text-[15px] shadow-lg">
          <Link href={`/karya/${id}`} className={ITEM}>
            <Eye aria-hidden className="size-[18px] text-muted" />
            Lihat Karya
          </Link>
          {isOwner && (
            <Link href={`/karya/${id}/edit`} className={ITEM}>
              <Pencil aria-hidden className="size-[18px] text-muted" />
              Edit Karya
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
