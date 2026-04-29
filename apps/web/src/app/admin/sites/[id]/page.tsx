import { prisma } from "@cms/db";
import { getSession } from "@/lib/session";
import { notFound } from "next/navigation";
import Link from "next/link";

export default async function SiteAdminPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSession();
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) notFound();

  const site = await prisma.site.findUnique({
    where: { id },
    include: {
      tenant: {
        include: {
          memberships: { where: { userId }, select: { role: true } }
        }
      },
      pages: { select: { id: true, slug: true, title: true, status: true } }
    }
  });
  if (!site) notFound();
  if (site.tenant.memberships.length === 0) notFound();

  return (
    <div className="space-y-6">
      <section>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-semibold tracking-tight">{site.name}</h1>
          <Link
            href={`/admin/sites/${site.id}/assets`}
            className="rounded-xl border border-black/15 px-4 py-2 text-sm font-medium hover:bg-black/5"
          >
            Assets
          </Link>
        </div>
        <p className="mt-1 text-sm text-black/60">
          Subdominio: <span className="font-medium">{site.subdomain}</span>
        </p>
      </section>

      <section className="rounded-2xl border border-black/10 bg-white p-6">
        <h2 className="text-lg font-semibold">Páginas</h2>
        {site.pages.length === 0 ? (
          <p className="mt-2 text-sm text-black/60">No hay páginas todavía.</p>
        ) : (
          <ul className="mt-4 space-y-2">
            {site.pages.map((p) => (
              <li
                key={p.id}
                className="rounded-xl border border-black/10 p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="font-medium">{p.title}</div>
                    <div className="text-xs text-black/60">/{p.slug}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-xs text-black/60">{p.status}</div>
                    <Link
                      className="text-sm underline underline-offset-4"
                      href={`/admin/pages/${p.id}/edit`}
                    >
                      Editar
                    </Link>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

