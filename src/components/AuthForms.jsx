"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Lock, Mail, User } from "lucide-react";
import { signIn, signUp } from "@/actions/auth";
import AuthField from "./AuthField";

function FormMessage({ message }) {
  return (
    <div role="alert">
      {message && <p className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger-text">{message}</p>}
    </div>
  );
}

function SubmitButton({ pending, children }) {
  return (
    <button disabled={pending} className="h-12 w-full rounded-xl bg-primary font-semibold text-white shadow-sm hover:bg-primary/90 disabled:opacity-60">
      {children}
    </button>
  );
}

function SwitchPage({ question, href, children }) {
  return (
    <p className="text-center text-muted">
      {question}{" "}
      <Link href={href} className="font-bold text-primary hover:underline">{children}</Link>
    </p>
  );
}

export function SignInForm() {
  const [state, action, pending] = useActionState(signIn, {});
  const { values = {}, errors = {}, message } = state;

  return (
    <form action={action} noValidate className="mt-10 space-y-6">
      <FormMessage message={message} />
      <AuthField label="Email" name="email" type="email" icon={Mail} placeholder="nama@email.com" autoComplete="email" defaultValue={values.email} error={errors.email} />
      <AuthField label="Kata Sandi" name="password" type="password" icon={Lock} placeholder="••••••••" autoComplete="current-password" error={errors.password} />
      <div className="flex items-center justify-between gap-4 text-sm">
        <label className="flex cursor-pointer items-center gap-2.5 text-muted">
          {/* key memaksa nilai awal dipakai lagi setelah form direset React */}
          <input key={String(values.remember)} type="checkbox" name="remember" defaultChecked={values.remember} className="size-5 accent-primary" />
          Ingat saya
        </label>
        <Link href="/lupa-kata-sandi" className="font-semibold text-primary hover:underline">Lupa kata sandi?</Link>
      </div>
      <SubmitButton pending={pending}>Masuk</SubmitButton>
      <SwitchPage question="Belum punya akun?" href="/daftar">Daftar</SwitchPage>
    </form>
  );
}

export function SignUpForm() {
  const [state, action, pending] = useActionState(signUp, {});
  const { values = {}, errors = {}, message } = state;

  return (
    <form action={action} noValidate className="mt-10 space-y-6">
      <FormMessage message={message} />
      <AuthField label="Nama Lengkap" name="name" icon={User} placeholder="Nama lengkapmu" autoComplete="name" defaultValue={values.name} error={errors.name} />
      <AuthField label="Email" name="email" type="email" icon={Mail} placeholder="nama@email.com" autoComplete="email" defaultValue={values.email} error={errors.email} />
      <AuthField label="Kata Sandi" name="password" type="password" icon={Lock} placeholder="Buat kata sandi" autoComplete="new-password" error={errors.password} />
      <AuthField label="Konfirmasi Kata Sandi" name="confirmation" type="password" icon={Lock} placeholder="Ulangi kata sandi" autoComplete="new-password" error={errors.confirmation} />
      <SubmitButton pending={pending}>Daftar</SubmitButton>
      <SwitchPage question="Sudah punya akun?" href="/masuk">Masuk</SwitchPage>
    </form>
  );
}
