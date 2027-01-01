import Link from "next/link";
import AuthShell from "@/components/AuthShell";

export const metadata = { title: "Lupa kata sandi" };

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      panel="bromo"
      title="Lupa kata sandi?"
      description="Pengaturan ulang otomatis belum tersedia. Hubungi pengelola Startix."
    >
      <Link href="/masuk" className="mt-10 flex h-12 items-center justify-center rounded-xl bg-primary font-semibold text-white shadow-sm hover:bg-primary/90">
        Kembali ke Masuk
      </Link>
    </AuthShell>
  );
}
