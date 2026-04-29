import { prisma } from "@cms/db";
import { parsePageContent } from "@/lib/pageContent";
import { requireUserId } from "@/lib/apiAuth";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = await requireUserId(req);
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await req.json().catch(() => null);
  const content = parsePageContent(body?.content);

  const page = await prisma.page.findUnique({
    where: { id },
    include: { site: { include: { tenant: true } } }
  });
  if (!page) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const membership = await prisma.membership.findUnique({
    where: { tenantId_userId: { tenantId: page.site.tenantId, userId } },
    select: { role: true }
  });
  if (!membership || (membership.role !== "admin" && membership.role !== "editor")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await prisma.pageContent.create({
    data: {
      pageId: page.id,
      version: 1,
      content
    }
  });

  if (page.status !== "draft") {
    await prisma.page.update({ where: { id: page.id }, data: { status: "draft" } });
  }

  return NextResponse.json({ ok: true });
}

