import { z } from "zod";

export const BlockTypeSchema = z.enum([
  "hero",
  "text",
  "image",
  "gallery",
  "button",
  "faq",
  "features",
  "divider"
]);
export type BlockType = z.infer<typeof BlockTypeSchema>;

export const HeroBlockSchema = z.object({
  id: z.string(),
  type: z.literal("hero"),
  props: z.object({
    heading: z.string().min(1),
    subheading: z.string().optional(),
    primaryCtaLabel: z.string().optional(),
    primaryCtaHref: z.string().optional(),
    secondaryCtaLabel: z.string().optional(),
    secondaryCtaHref: z.string().optional(),
    backgroundImageAssetId: z.string().optional()
  })
});

export const TextBlockSchema = z.object({
  id: z.string(),
  type: z.literal("text"),
  props: z.object({
    title: z.string().optional(),
    body: z.string().min(1)
  })
});

export const ImageBlockSchema = z.object({
  id: z.string(),
  type: z.literal("image"),
  props: z.object({
    assetId: z.string(),
    alt: z.string().optional(),
    caption: z.string().optional()
  })
});

export const GalleryBlockSchema = z.object({
  id: z.string(),
  type: z.literal("gallery"),
  props: z.object({
    assetIds: z.array(z.string()).min(1),
    columns: z.number().int().min(2).max(6).default(3)
  })
});

export const ButtonBlockSchema = z.object({
  id: z.string(),
  type: z.literal("button"),
  props: z.object({
    label: z.string().min(1),
    href: z.string().min(1),
    variant: z.enum(["primary", "secondary", "link"]).default("primary")
  })
});

export const FaqBlockSchema = z.object({
  id: z.string(),
  type: z.literal("faq"),
  props: z.object({
    title: z.string().optional(),
    items: z
      .array(
        z.object({
          q: z.string().min(1),
          a: z.string().min(1)
        })
      )
      .min(1)
  })
});

export const FeaturesBlockSchema = z.object({
  id: z.string(),
  type: z.literal("features"),
  props: z.object({
    title: z.string().optional(),
    items: z
      .array(
        z.object({
          title: z.string().min(1),
          description: z.string().optional()
        })
      )
      .min(1)
  })
});

export const DividerBlockSchema = z.object({
  id: z.string(),
  type: z.literal("divider"),
  props: z.object({
    style: z.enum(["line", "space"]).default("line")
  })
});

export const BlockSchema = z.discriminatedUnion("type", [
  HeroBlockSchema,
  TextBlockSchema,
  ImageBlockSchema,
  GalleryBlockSchema,
  ButtonBlockSchema,
  FaqBlockSchema,
  FeaturesBlockSchema,
  DividerBlockSchema
]);
export type Block = z.infer<typeof BlockSchema>;

export const PageContentSchemaV1 = z.object({
  version: z.literal(1),
  blocks: z.array(BlockSchema)
});
export type PageContentV1 = z.infer<typeof PageContentSchemaV1>;

export const PageContentSchema = PageContentSchemaV1;
export type PageContent = PageContentV1;

