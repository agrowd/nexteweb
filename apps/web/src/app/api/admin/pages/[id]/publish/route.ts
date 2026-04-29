import { prisma } from "@cms/db";
import { requireUserId } from "@/lib/apiAuth";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = await requireUserId(req);
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;

  const page = await prisma.page.findUnique({
    where: { id },
    include: {
      site: true,
      contents: { orderBy: { createdAt: "desc" }, take: 1 }
    }
  });
  if (!page) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const membership = await prisma.membership.findUnique({
    where: { tenantId_userId: { tenantId: page.site.tenantId, userId } },
    select: { role: true }
  });
  if (!membership || (membership.role !== "admin" && membership.role !== "editor")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (!page.contents[0]) {
    return NextResponse.json(
      { error: "No hay contenido para publicar." },
      { status: 400 }
    );
  }

  await prisma.page.update({
    where: { id: page.id },
    data: { status: "published", publishedAt: new Date() }
  });

  return NextResponse.json({ ok: true });
}

