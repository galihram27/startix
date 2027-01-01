import { initials } from "@/lib/format";

const SIZES = {
  28: "size-7 text-[11px]",
  36: "size-9 text-[13px]",
  40: "size-10 text-sm",
};

// Hiasan saja: nama lengkap selalu ditulis di dekatnya atau di aria-label induknya.
export default function Avatar({ name, size = 28 }) {
  return (
    <span aria-hidden className={`flex shrink-0 items-center justify-center rounded-full bg-primary-soft font-bold text-primary ${SIZES[size]}`}>
      {initials(name)}
    </span>
  );
}
