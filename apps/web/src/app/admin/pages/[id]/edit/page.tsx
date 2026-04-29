import { prisma } from "@cms/db";
import { getSession } from "@/lib/session";
import { notFound } from "next/navigation";
import { PageEditor } from "./_components/PageEditor";

export default async function EditPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await getSession();
  const userId = session?.user?.id;
  if (!userId) notFound();

  const page = await prisma.page.findUnique({
    where: { id },
    include: {
      site: {
        include: {
          tenant: {
            include: { memberships: { where: { userId }, select: { role: true } } }
          }
        }
      },
      contents: { orderBy: { createdAt: "desc" }, take: 1 }
    }
  });
  if (!page) notFound();
  if (page.site.tenant.memberships.length === 0) notFound();

  const latest = page.contents[0]?.content ?? { version: 1, blocks: [] };

  return (
    <PageEditor
      page={{
        id: page.id,
        title: page.title,
        slug: page.slug,
        status: page.status,
        siteId: page.siteId
      }}
      initialContent={latest}
    />
  );
}

