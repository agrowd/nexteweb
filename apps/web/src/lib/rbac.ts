import { prisma } from "@cms/db";

export type Role = "admin" | "editor" | "viewer";

const roleRank: Record<Role, number> = { viewer: 1, editor: 2, admin: 3 };

export async function hasTenantRole(opts: {
  userId: string;
  tenantId: string;
  minRole: Role;
}) {
  const membership = await prisma.membership.findUnique({
    where: { tenantId_userId: { tenantId: opts.tenantId, userId: opts.userId } },
    select: { role: true }
  });
  if (!membership) return false;
  return roleRank[membership.role as Role] >= roleRank[opts.minRole];
}

