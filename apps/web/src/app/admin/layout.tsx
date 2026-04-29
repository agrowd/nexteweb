import type { ReactNode } from "react";
import Link from "next/link";
import { SignOutButton } from "@/app/admin/_components/SignOutButton";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b border-black/10 bg-white/70 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3">
          <div className="flex items-center gap-4">
            <Link href="/admin/dashboard" className="font-semibold">
              CMS
            </Link>
            <nav className="text-sm text-black/70">
              <Link className="hover:text-black" href="/admin/dashboard">
                Dashboard
              </Link>
            </nav>
          </div>
          <SignOutButton />
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8">{children}</main>
    </div>
  );
}

