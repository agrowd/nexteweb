import type { ImageBlockSchema } from "@cms/shared";
import type { z } from "zod";

type ImageBlock = z.infer<typeof ImageBlockSchema>;

export function ImageBlock({
  block,
  assetById
}: {
  block: ImageBlock;
  assetById?: Record<string, string>;
}) {
  const url = assetById?.[block.props.assetId];
  return (
    <section className="mx-auto max-w-5xl px-6 py-10">
      {url ? (
        <figure className="overflow-hidden rounded-2xl border border-black/10 bg-black/[0.02]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt={block.props.alt ?? ""}
            className="h-auto w-full"
            src={url}
          />
          {block.props.caption ? (
            <figcaption className="px-4 py-3 text-sm text-black/70">
              {block.props.caption}
            </figcaption>
          ) : null}
        </figure>
      ) : (
        <div className="rounded-2xl border border-black/10 bg-black/[0.02] p-6">
          <div className="text-sm text-black/60">
            Imagen (assetId:{" "}
            <span className="font-mono">{block.props.assetId}</span>)
          </div>
        </div>
      )}
    </section>
  );
}

