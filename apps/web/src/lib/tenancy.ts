import { prisma } from "@cms/db";

export function normalizeHost(host: string) {
  return host.trim().toLowerCase().split(":")[0] ?? "";
}

export async function resolveSiteByHost(host: string) {
  const normalized = normalizeHost(host);
  if (!normalized) return null;

  const rootDomain = (process.env.ROOT_DOMAIN ?? "").toLowerCase();

  if (rootDomain && normalized.endsWith(`.${rootDomain}`)) {
    const subdomain = normalized.slice(0, -1 * (rootDomain.length + 1));
    if (subdomain) {
      return prisma.site.findUnique({
        where: { subdomain },
        select: { id: true, tenantId: true, subdomain: true, name: true }
      });
    }
  }

  // Si no es subdominio, intentar custom domain
  const domain = await prisma.domain.findUnique({
    where: { hostname: normalized },
    include: { site: { select: { id: true, tenantId: true, subdomain: true, name: true } } }
  });
  return domain?.site ?? null;
}

