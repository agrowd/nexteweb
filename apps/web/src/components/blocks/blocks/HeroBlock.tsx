import type { HeroBlockSchema } from "@cms/shared";
import type { z } from "zod";

type HeroBlock = z.infer<typeof HeroBlockSchema>;

export function HeroBlock({
  block,
  assetById
}: {
  block: HeroBlock;
  assetById?: Record<string, string>;
}) {
  const bgUrl = block.props.backgroundImageAssetId
    ? assetById?.[block.props.backgroundImageAssetId]
    : undefined;

  return (
    <section
      className="border-b border-black/5 bg-gradient-to-b from-black/[0.03] to-transparent"
      style={
        bgUrl
          ? {
              backgroundImage: `linear-gradient(to bottom, rgba(255,255,255,0.75), rgba(255,255,255,1)), url(${bgUrl})`,
              backgroundSize: "cover",
              backgroundPosition: "center"
            }
          : undefined
      }
    >
      <div className="mx-auto max-w-5xl px-6 py-20">
        <h1 className="text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
          {block.props.heading}
        </h1>
        {block.props.subheading ? (
          <p className="mt-4 max-w-2xl text-pretty text-lg text-black/70">
            {block.props.subheading}
          </p>
        ) : null}

        <div className="mt-8 flex flex-wrap gap-3">
          {block.props.primaryCtaLabel && block.props.primaryCtaHref ? (
            <a
              className="rounded-xl bg-black px-4 py-2 text-sm font-medium text-white"
              href={block.props.primaryCtaHref}
            >
              {block.props.primaryCtaLabel}
            </a>
          ) : null}
          {block.props.secondaryCtaLabel && block.props.secondaryCtaHref ? (
            <a
              className="rounded-xl border border-black/15 px-4 py-2 text-sm font-medium"
              href={block.props.secondaryCtaHref}
            >
              {block.props.secondaryCtaLabel}
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}

