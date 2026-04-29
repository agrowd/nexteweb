import type { DividerBlockSchema } from "@cms/shared";
import type { z } from "zod";

type DividerBlock = z.infer<typeof DividerBlockSchema>;

export function DividerBlock({ block }: { block: DividerBlock }) {
  if (block.props.style === "space") {
    return <div className="h-10" />;
  }

  return (
    <div className="mx-auto max-w-5xl px-6">
      <div className="border-t border-black/10" />
    </div>
  );
}

