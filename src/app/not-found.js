import Link from "next/link";
import Logo from "@/components/Logo";

export const metadata = { title: "Halaman tidak ditemukan" };

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <Logo />
      <h1 className="mt-6 text-3xl font-extrabold tracking-tight sm:text-[40px] sm:leading-tight">Halaman tidak ditemukan</h1>
      <p className="text-muted">Alamatnya salah atau halamannya sudah dihapus.</p>
      <Link href="/karya" className="mt-4 flex h-12 items-center rounded-xl bg-primary px-6 font-semibold text-white hover:bg-primary/90">
        Ke Eksplorasi
      </Link>
    </main>
  );
}
