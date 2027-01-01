"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Folder, Menu, Plus, X } from "lucide-react";
import Logo from "./Logo";

const LINKS = [
  { href: "/karya", label: "Eksplorasi", icon: Compass },
  { href: "/karya-saya", label: "Karya Saya", icon: Folder },
];

const ADD_BUTTON = "flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-6 font-semibold text-white shadow-sm hover:bg-primary/90";

// `account` dikirim dari server karena membaca sesi pengguna.
export default function Navbar({ account }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const ToggleIcon = open ? X : Menu;

  return (
    <header className="mx-auto w-full max-w-[1392px] px-6">
      <div className="flex h-20 items-center gap-4">
        <Link href="/karya" onClick={close} aria-label="Startix, ke Eksplorasi" className="rounded-lg">
          <Logo />
        </Link>
        <nav aria-label="Utama" className="ml-5 hidden h-full gap-6 sm:flex lg:ml-7 lg:gap-9">
          {LINKS.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-2.5 border-y-2 border-t-transparent px-0.5 font-medium ${active ? "border-b-primary text-primary" : "border-b-transparent text-body hover:text-ink"}`}
              >
                <Icon aria-hidden className="hidden size-[19px] md:block" strokeWidth={1.75} />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-3 sm:gap-5">
          <Link href="/karya/tambah" className={`${ADD_BUTTON} hidden sm:flex`}>
            <Plus aria-hidden className="size-[18px]" />
            Tambah Karya
          </Link>
          {account}
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="menu-seluler"
            aria-label={open ? "Tutup menu" : "Buka menu"}
            className="flex size-11 items-center justify-center rounded-xl border border-line sm:hidden"
          >
            <ToggleIcon aria-hidden className="size-5" />
          </button>
        </div>
      </div>
      <nav id="menu-seluler" aria-label="Seluler" hidden={!open} className="space-y-1 border-t border-line py-3 sm:hidden">
        {LINKS.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            onClick={close}
            aria-current={pathname === href ? "page" : undefined}
            className={`flex h-12 items-center gap-3 rounded-xl px-3 font-medium ${pathname === href ? "bg-primary-soft text-primary" : "text-body"}`}
          >
            <Icon aria-hidden className="size-5" strokeWidth={1.75} />
            {label}
          </Link>
        ))}
        <Link href="/karya/tambah" onClick={close} className={ADD_BUTTON}>
          <Plus aria-hidden className="size-[18px]" />
          Tambah Karya
        </Link>
      </nav>
    </header>
  );
}
