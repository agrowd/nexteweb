import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { resolveSiteByHost } from "@/lib/tenancy";
import { prisma } from "@cms/db";
import { RenderBlocks } from "@/components/blocks/RenderBlocks";
import { PageContentSchema } from "@cms/shared";

export default async function PublicPage({
  params
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const host = (await headers()).get("host") ?? "";
  const site = await resolveSiteByHost(host);
  if (!site) notFound();

  const pageSlug = slug.join("/") || "inicio";

  const page = await prisma.page.findFirst({
    where: {
      siteId: site.id,
      slug: pageSlug,
      status: "published"
    },
    include: {
      contents: { orderBy: { createdAt: "desc" }, take: 1 }
    }
  });
  if (!page) notFound();

  const content = page.contents[0]?.content;
  if (!content) notFound();

  const parsed = PageContentSchema.safeParse(content);
  if (!parsed.success) notFound();

  const assetIds = new Set<string>();
  for (const b of parsed.data.blocks) {
    if (b.type === "image") assetIds.add(b.props.assetId);
    if (b.type === "gallery") b.props.assetIds.forEach((id) => assetIds.add(id));
    if (b.type === "hero" && b.props.backgroundImageAssetId) {
      assetIds.add(b.props.backgroundImageAssetId);
    }
  }

  const assets = assetIds.size
    ? await prisma.asset.findMany({
        where: { siteId: site.id, id: { in: [...assetIds] } },
        select: { id: true, url: true }
      })
    : [];

  const assetById = Object.fromEntries(assets.map((a) => [a.id, a.url]));

  return (
    <div className="min-h-screen">
      <RenderBlocks content={parsed.data} assetById={assetById} />
    </div>
  );
}

