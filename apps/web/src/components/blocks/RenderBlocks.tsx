import type { PageContent } from "@cms/shared";
import {
  BlockSchema,
  type Block,
  type PageContent as SharedPageContent
} from "@cms/shared";
import { HeroBlock } from "./blocks/HeroBlock";
import { TextBlock } from "./blocks/TextBlock";
import { ImageBlock } from "./blocks/ImageBlock";
import { GalleryBlock } from "./blocks/GalleryBlock";
import { ButtonBlock } from "./blocks/ButtonBlock";
import { FaqBlock } from "./blocks/FaqBlock";
import { FeaturesBlock } from "./blocks/FeaturesBlock";
import { DividerBlock } from "./blocks/DividerBlock";

export function RenderBlocks({
  content,
  assetById
}: {
  content: PageContent | SharedPageContent;
  assetById?: Record<string, string>;
}) {
  const blocks = content.blocks
    .map((b) => BlockSchema.safeParse(b))
    .filter((r): r is { success: true; data: Block } => r.success)
    .map((r) => r.data);

  return (
    <div className="flex flex-col">
      {blocks.map((block) => (
        <div key={block.id}>
          {block.type === "hero" ? (
            <HeroBlock block={block} assetById={assetById} />
          ) : block.type === "text" ? (
            <TextBlock block={block} />
          ) : block.type === "image" ? (
            <ImageBlock block={block} assetById={assetById} />
          ) : block.type === "gallery" ? (
            <GalleryBlock block={block} assetById={assetById} />
          ) : block.type === "button" ? (
            <ButtonBlock block={block} />
          ) : block.type === "faq" ? (
            <FaqBlock block={block} />
          ) : block.type === "features" ? (
            <FeaturesBlock block={block} />
          ) : (
            <DividerBlock block={block} />
          )}
        </div>
      ))}
    </div>
  );
}

