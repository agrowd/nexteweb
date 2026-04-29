import { prisma } from "@cms/db";
import { requireUserId } from "@/lib/apiAuth";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ siteId: string }> }
) {
  const userId = await requireUserId(req);
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { siteId } = await params;
  const site = await prisma.site.findUnique({ where: { id: siteId } });
  if (!site) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const membership = await prisma.membership.findUnique({
    where: { tenantId_userId: { tenantId: site.tenantId, userId } },
    select: { role: true }
  });
  if (!membership) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const assets = await prisma.asset.findMany({
    where: { siteId },
    orderBy: { createdAt: "desc" },
    select: { id: true, url: true, mime: true, size: true, createdAt: true }
  });
  return NextResponse.json({ assets });
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ siteId: string }> }
) {
  const userId = await requireUserId(req);
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { siteId } = await params;
  const site = await prisma.site.findUnique({ where: { id: siteId } });
  if (!site) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const membership = await prisma.membership.findUnique({
    where: { tenantId_userId: { tenantId: site.tenantId, userId } },
    select: { role: true }
  });
  if (!membership || (membership.role !== "admin" && membership.role !== "editor")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Falta el archivo." }, { status: 400 });
  }

  const buf = Buffer.from(await file.arrayBuffer());

  const asset = await prisma.asset.create({
    data: {
      siteId,
      url: "/media/pending",
      mime: file.type || "application/octet-stream",
      size: buf.length
    }
  });

  const uploadsDir = join(process.cwd(), "uploads");
  await mkdir(uploadsDir, { recursive: true });
  await writeFile(join(uploadsDir, asset.id), buf);

  const url = `/media/${asset.id}`;
  await prisma.asset.update({ where: { id: asset.id }, data: { url } });

  return NextResponse.json({ asset: { id: asset.id, url } });
}

