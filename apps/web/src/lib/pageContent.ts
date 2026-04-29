import { PageContentSchema, type PageContent } from "@cms/shared";

export function parsePageContent(input: unknown): PageContent {
  return PageContentSchema.parse(input);
}

