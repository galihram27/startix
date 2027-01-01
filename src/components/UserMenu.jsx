"use client";

import { useRef, useState } from "react";
import { ChevronDown, LogOut } from "lucide-react";
import { signOut } from "@/actions/auth";
import { useDismiss } from "@/lib/useDismiss";
import Avatar from "./Avatar";

export default function UserMenu({ name }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);

  useDismiss(open, setOpen, rootRef, triggerRef);

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label={`Akun ${name}`}
        className="flex items-center gap-2.5 rounded-full lg:rounded-xl"
      >
        <Avatar name={name} size={40} />
        <span className="hidden max-w-40 truncate font-medium lg:block">{name}</span>
        <ChevronDown aria-hidden className="hidden size-[18px] text-muted sm:block" />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-20 mt-3 w-52 rounded-xl border border-line bg-white p-1.5 shadow-lg">
          <p className="truncate px-3 py-2 text-sm text-muted lg:hidden">{name}</p>
          <form action={signOut}>
            <button className="flex h-11 w-full items-center gap-2.5 rounded-lg px-3 font-medium hover:bg-surface">
              <LogOut aria-hidden className="size-[18px] text-muted" />
              Keluar
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
