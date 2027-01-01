import AuthPanel from "./AuthPanel";
import Logo from "./Logo";

const PANELS = {
  bromo: { image: "/auth/auth-bromo.jpg", title: "Jejak Pagi di Bromo", creator: "Raka Putra", kind: "Dokumenter", activeDot: 0 },
  tanah: { image: "/auth/auth-tanah.jpg", title: "Dari Tanah, Lewat Tangan", creator: "Nadia Ayu", kind: "Film pendek", activeDot: 1 },
};

export default function AuthShell({ panel, title, description, children }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,916fr)_minmax(0,960fr)] lg:p-[22px]">
      <AuthPanel {...PANELS[panel]} />
      <main className="flex items-center justify-center px-6 py-12 xl:pl-17">
        <div className="w-full max-w-[520px]">
          <Logo />
          <h1 className="mt-14 text-[32px] font-extrabold leading-tight tracking-tight sm:text-[40px]">{title}</h1>
          <p className="mt-4 text-muted">{description}</p>
          {children}
        </div>
      </main>
    </div>
  );
}
