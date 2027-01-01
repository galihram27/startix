"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowUpNarrowWide, ChevronDown, LayoutGrid, Search, X } from "lucide-react";
import { CATEGORIES } from "@/lib/categories";
import { galleryHref, parseGalleryParams, SORTS } from "@/lib/gallery";

const CHIPS = [[null, { label: "Semua", icon: LayoutGrid }], ...Object.entries(CATEGORIES)];

function SearchBox({ q, onSearch }) {
  const inputRef = useRef(null);

  // Menyamakan isi kotak dengan URL, misalnya setelah tombol Kembali ditekan.
  useEffect(() => {
    if (inputRef.current.value.trim() !== q) inputRef.current.value = q;
  }, [q]);

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(inputRef.current.value.trim());
      }}
      className="relative w-full sm:w-[300px] lg:w-[360px]"
    >
      <Search aria-hidden className="pointer-events-none absolute left-5 top-1/2 size-[18px] -translate-y-1/2 text-muted" />
      <input
        ref={inputRef}
        name="q"
        defaultValue={q}
        maxLength={100}
        enterKeyHint="search"
        autoComplete="off"
        aria-label="Cari judul atau kreator"
        placeholder="Cari judul atau kreator"
        className="h-[52px] w-full rounded-xl border border-line-strong pl-[50px] pr-12 placeholder:text-faint focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
      />
      {q && (
        <button
          type="button"
          onClick={() => {
            inputRef.current.value = "";
            inputRef.current.focus();
            onSearch("");
          }}
          aria-label="Hapus pencarian"
          className="absolute right-1.5 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-lg text-muted hover:text-ink"
        >
          <X aria-hidden className="size-[18px]" />
        </button>
      )}
    </form>
  );
}

// Dirender juga sebagai fallback Suspense dengan parameter bawaan.
export function ToolbarView({ title, basePath, params, onNavigate }) {
  return (
    <>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-[32px] font-extrabold leading-tight tracking-tight sm:text-[40px]">{title}</h1>
        <SearchBox q={params.q} onSearch={(q) => onNavigate?.({ q })} />
      </div>
      <div className="mt-8 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label="Kategori" className="-mx-6 flex gap-3 overflow-x-auto px-6 py-1 [scrollbar-width:none] md:mx-0 md:px-0">
          {CHIPS.map(([category, { label, icon: Icon }]) => {
            const active = params.category === category;
            return (
              <Link
                key={label}
                href={galleryHref(basePath, params, { category })}
                aria-current={active ? "true" : undefined}
                className={`flex h-11 shrink-0 items-center gap-2.5 rounded-full border px-[18px] text-sm font-medium ${active ? "border-primary bg-primary-soft text-primary" : "border-line hover:border-line-strong hover:bg-surface"}`}
              >
                <Icon aria-hidden className="size-[18px]" strokeWidth={1.75} />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="relative flex shrink-0 items-center self-end lg:self-auto">
          <ArrowUpNarrowWide aria-hidden className="pointer-events-none absolute left-2 size-[18px]" strokeWidth={1.75} />
          <select
            aria-label="Urutkan"
            value={params.sort}
            onChange={(event) => onNavigate?.({ sort: event.target.value })}
            className="h-11 cursor-pointer appearance-none rounded-lg bg-transparent pl-[34px] pr-8 font-medium [field-sizing:content]"
          >
            {Object.entries(SORTS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
          <ChevronDown aria-hidden className="pointer-events-none absolute right-1 size-[18px] text-muted" />
        </div>
      </div>
    </>
  );
}

export default function GalleryToolbar({ title, basePath }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const params = parseGalleryParams((key) => searchParams.get(key));

  return (
    <ToolbarView
      title={title}
      basePath={basePath}
      params={params}
      onNavigate={(changes) => router.push(galleryHref(basePath, params, changes))}
    />
  );
}
