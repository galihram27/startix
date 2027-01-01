import { SignUpForm } from "@/components/AuthForms";
import AuthShell from "@/components/AuthShell";

export const metadata = { title: "Daftar" };

export default function SignUpPage() {
  return (
    <AuthShell panel="tanah" title="Buat akun Startix" description="Daftar untuk membagikan karya pertamamu.">
      <SignUpForm />
    </AuthShell>
  );
}
