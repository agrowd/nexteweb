"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function UploadAssetForm({ siteId }: { siteId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      className="mt-4 flex flex-wrap items-center gap-3"
      onSubmit={async (e) => {
        e.preventDefault();
        setError(null);
        setLoading(true);
        const form = e.currentTarget;
        const fd = new FormData(form);
        const res = await fetch(`/api/admin/sites/${siteId}/assets`, {
          method: "POST",
          body: fd
        });
        setLoading(false);
        if (!res.ok) {
          const body = (await res.json().catch(() => null)) as
            | { error?: string }
            | null;
          setError(body?.error ?? "No se pudo subir.");
          return;
        }
        form.reset();
        router.refresh();
      }}
    >
      <input name="file" type="file" accept="image/*" required />
      <button
        className="rounded-xl bg-black px-4 py-2 text-sm font-medium text-white hover:bg-black/90 disabled:opacity-60"
        type="submit"
        disabled={loading}
      >
        {loading ? "Subiendo..." : "Subir"}
      </button>
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
    </form>
  );
}

