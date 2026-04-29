"use client";

import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [tenantName, setTenantName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  return (
    <main className="flex-1 grid place-items-center px-6 py-16">
      <form
        className="w-full max-w-md rounded-2xl border border-black/10 bg-white/70 p-6 shadow-sm backdrop-blur"
        onSubmit={async (e) => {
          e.preventDefault();
          setError(null);
          setLoading(true);

          const res = await fetch("/api/auth/bootstrap", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ name, email, password, tenantName })
          });

          setLoading(false);

          if (!res.ok) {
            const body = (await res.json().catch(() => null)) as
              | { error?: string }
              | null;
            setError(body?.error ?? "No se pudo crear el usuario.");
            return;
          }

          await signIn("credentials", {
            email,
            password,
            redirect: false,
            callbackUrl: "/admin"
          });

          router.push("/admin");
        }}
      >
        <h1 className="text-xl font-semibold tracking-tight">
          Crear primer usuario
        </h1>
        <p className="mt-1 text-sm text-black/60">
          Solo funciona si todavía no existe ningún usuario en la base.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-4">
          <label className="block">
            <span className="text-sm font-medium">Nombre</span>
            <input
              className="mt-1 w-full rounded-xl border border-black/15 bg-white px-3 py-2 outline-none focus:border-black/30"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
            />
          </label>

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
              autoComplete="new-password"
              required
            />
          </label>

          <label className="block">
            <span className="text-sm font-medium">Nombre del cliente</span>
            <input
              className="mt-1 w-full rounded-xl border border-black/15 bg-white px-3 py-2 outline-none focus:border-black/30"
              value={tenantName}
              onChange={(e) => setTenantName(e.target.value)}
              placeholder="Ej: ACME S.A."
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
          {loading ? "Creando..." : "Crear y entrar"}
        </button>

        <Link
          className="mt-4 block text-center text-sm text-black/70 underline underline-offset-4"
          href="/login"
        >
          Volver a login
        </Link>
      </form>
    </main>
  );
}

