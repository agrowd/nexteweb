import type { GalleryBlockSchema } from "@cms/shared";
import type { z } from "zod";

type GalleryBlock = z.infer<typeof GalleryBlockSchema>;

export function GalleryBlock({
  block,
  assetById
}: {
  block: GalleryBlock;
  assetById?: Record<string, string>;
}) {
  const cols = Math.max(2, Math.min(6, block.props.columns ?? 3));
  return (
    <section className="mx-auto max-w-5xl px-6 py-10">
      <div
        className="grid gap-3"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {block.props.assetIds.map((id) => (
          <div key={id} className="overflow-hidden rounded-2xl border border-black/10 bg-black/[0.02]">
            {assetById?.[id] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="aspect-[4/3] h-auto w-full object-cover" src={assetById[id]} alt="" />
            ) : (
              <div className="aspect-[4/3] p-3">
                <div className="text-xs text-black/60">
                  assetId: <span className="font-mono">{id}</span>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

