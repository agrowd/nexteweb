"use client";

import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";

export function LoginForm({ callbackUrl }: { callbackUrl: string }) {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  return (
    <main className="flex-1 grid place-items-center px-6 py-16">
      <form
        className="w-full max-w-sm rounded-2xl border border-black/10 bg-white/70 p-6 shadow-sm backdrop-blur"
        onSubmit={async (e) => {
          e.preventDefault();
          setError(null);
          setLoading(true);

          const res = await signIn("credentials", {
            email,
            password,
            redirect: false,
            callbackUrl
          });

          setLoading(false);

          if (!res || res.error) {
            setError("Email o contraseña incorrectos.");
            return;
          }

          router.push(res.url ?? callbackUrl);
        }}
      >
        <h1 className="text-xl font-semibold tracking-tight">Ingresar</h1>
        <p className="mt-1 text-sm text-black/60">
          Accedé al panel para gestionar sitios y páginas.
        </p>

        <div className="mt-6 space-y-4">
          <label className="block">
            <span className="text-sm font-medium">Email</span>
            <input
              className="mt-1 w-full rounded-xl border border-black/15 bg-white px-3 py-2 outline-none focus:border-black/30"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium">Contraseña</span>
            <input
              className="mt-1 w-full rounded-xl border border-black/15 bg-white px-3 py-2 outline-none focus:border-black/30"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </label>

          {error ? (
            <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
              {error}
            </p>
          ) : null}
        </div>

        <button
          className="mt-6 w-full rounded-xl bg-black px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
          type="submit"
          disabled={loading}
        >
          {loading ? "Ingresando..." : "Ingresar"}
        </button>

        <Link
          className="mt-4 block text-center text-sm text-black/70 underline underline-offset-4"
          href="/register"
        >
          Crear primer usuario (solo si no hay ninguno)
        </Link>
      </form>
    </main>
  );
}

