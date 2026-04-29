import { prisma } from "@cms/db";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { notFound } from "next/navigation";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const asset = await prisma.asset.findUnique({
    where: { id },
    select: { mime: true }
  });
  if (!asset) notFound();

  const filePath = join(process.cwd(), "uploads", id);
  const data = await readFile(filePath).catch(() => null);
  if (!data) notFound();

  return new Response(data, {
    headers: {
      "content-type": asset.mime,
      "cache-control": "public, max-age=31536000, immutable"
    }
  });
}

