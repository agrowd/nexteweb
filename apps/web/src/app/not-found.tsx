import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen grid place-items-center px-6 py-16">
      <div className="max-w-md rounded-2xl border border-black/10 bg-white p-6">
        <h1 className="text-xl font-semibold tracking-tight">404</h1>
        <p className="mt-2 text-sm text-black/60">
          No encontramos esta página.
        </p>
        <Link
          className="mt-4 inline-block text-sm underline underline-offset-4"
          href="/"
        >
          Volver al inicio
        </Link>
      </div>
    </main>
  );
}

