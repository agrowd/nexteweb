import { prisma } from "@cms/db";
import { getSession } from "@/lib/session";
import { cookies } from "next/headers";
import Link from "next/link";
import { setActiveTenant } from "./actions";

export default async function DashboardPage() {
  const session = await getSession();
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) {
    return (
      <div className="rounded-xl border border-black/10 bg-white p-6">
        Sesión inválida.
      </div>
    );
  }

  const memberships = await prisma.membership.findMany({
    where: { userId },
    include: {
      tenant: {
        include: {
          sites: { select: { id: true, name: true, subdomain: true } }
        }
      }
    },
    orderBy: { createdAt: "asc" }
  });

  const activeTenant = (await cookies()).get("cms_tenant")?.value ?? null;

  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-sm text-black/60">
          Seleccioná un cliente para empezar a editar sitios y páginas.
        </p>
      </section>

      <section className="rounded-2xl border border-black/10 bg-white p-6">
        <h2 className="text-lg font-semibold">Clientes</h2>

        {memberships.length === 0 ? (
          <p className="mt-2 text-sm text-black/60">No tenés memberships.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {memberships.map((m) => {
              const isActive = activeTenant === m.tenantId;
              return (
                <li
                  key={m.id}
                  className="rounded-xl border border-black/10 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="font-medium">{m.tenant.name}</div>
                      <div className="text-xs text-black/60">
                        Rol: <span className="font-medium">{m.role}</span>
                      </div>
                    </div>

                    <form action={setActiveTenant}>
                      <input type="hidden" name="tenantId" value={m.tenantId} />
                      <button
                        className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                          isActive
                            ? "bg-black text-white"
                            : "border border-black/15 hover:bg-black/5"
                        }`}
                        type="submit"
                      >
                        {isActive ? "Activo" : "Seleccionar"}
                      </button>
                    </form>
                  </div>

                  <div className="mt-4">
                    <div className="text-sm font-medium">Sitios</div>
                    {m.tenant.sites.length === 0 ? (
                      <p className="mt-1 text-sm text-black/60">
                        Todavía no hay sitios.
                      </p>
                    ) : (
                      <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                        {m.tenant.sites.map((s) => (
                          <li
                            key={s.id}
                            className="rounded-xl border border-black/10 p-3"
                          >
                            <div className="text-sm font-medium">{s.name}</div>
                            <div className="text-xs text-black/60">
                              Subdominio: {s.subdomain}
                            </div>
                            <div className="mt-2 flex gap-2">
                              <Link
                                href={`/admin/sites/${s.id}`}
                                className="text-sm underline underline-offset-4"
                              >
                                Administrar
                              </Link>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

