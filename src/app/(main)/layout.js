import { Suspense } from "react";
import Navbar from "@/components/Navbar";
import UserMenu from "@/components/UserMenu";
import { requireUser } from "@/lib/session";

async function Account() {
  const { name } = await requireUser();
  return <UserMenu name={name} />;
}

export default function MainLayout({ children }) {
  return (
    <>
      <Navbar
        account={
          <Suspense fallback={<span aria-hidden className="size-10 animate-pulse rounded-full bg-line" />}>
            <Account />
          </Suspense>
        }
      />
      <main className="mx-auto w-full max-w-[1392px] px-6 pb-20 pt-9">{children}</main>
    </>
  );
}
