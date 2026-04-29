import { prisma } from "@cms/db";
import { getSession } from "@/lib/session";
import { notFound } from "next/navigation";
import { UploadAssetForm } from "./_components/UploadAssetForm";

export default async function AssetsPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: siteId } = await params;
  const session = await getSession();
  const userId = session?.user?.id;
  if (!userId) notFound();

  const site = await prisma.site.findUnique({
    where: { id: siteId },
    include: {
      tenant: { include: { memberships: { where: { userId }, select: { role: true } } } },
      assets: { orderBy: { createdAt: "desc" } }
    }
  });
  if (!site) notFound();
  if (site.tenant.memberships.length === 0) notFound();

  return (
    <div className="space-y-6">
      <section>
        <h1 className="text-2xl font-semibold tracking-tight">Assets</h1>
        <p className="mt-1 text-sm text-black/60">
          Subí imágenes y usalas en bloques de Imagen/Galería.
        </p>
      </section>

      <section className="rounded-2xl border border-black/10 bg-white p-6">
        <h2 className="text-lg font-semibold">Subir</h2>
        <UploadAssetForm siteId={siteId} />
      </section>

      <section className="rounded-2xl border border-black/10 bg-white p-6">
        <h2 className="text-lg font-semibold">Listado</h2>
        {site.assets.length === 0 ? (
          <p className="mt-2 text-sm text-black/60">Todavía no hay assets.</p>
        ) : (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {site.assets.map((a) => (
              <li
                key={a.id}
                className="overflow-hidden rounded-2xl border border-black/10"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className="aspect-[4/3] w-full object-cover"
                  src={a.url}
                  alt=""
                />
                <div className="p-3">
                  <div className="text-xs text-black/60">assetId</div>
                  <div className="truncate font-mono text-xs">{a.id}</div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

