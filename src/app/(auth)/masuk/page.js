import { SignInForm } from "@/components/AuthForms";
import AuthShell from "@/components/AuthShell";

export const metadata = { title: "Masuk" };

export default function SignInPage() {
  return (
    <AuthShell panel="bromo" title="Masuk ke Startix" description="Masuk untuk menjelajahi dan mengelola karya.">
      <SignInForm />
    </AuthShell>
  );
}
