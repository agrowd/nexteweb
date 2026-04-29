import type { TextBlockSchema } from "@cms/shared";
import type { z } from "zod";

type TextBlock = z.infer<typeof TextBlockSchema>;

export function TextBlock({ block }: { block: TextBlock }) {
  return (
    <section className="mx-auto max-w-5xl px-6 py-10">
      {block.props.title ? (
        <h2 className="text-xl font-semibold tracking-tight">
          {block.props.title}
        </h2>
      ) : null}
      <p className="mt-3 whitespace-pre-wrap text-black/80">
        {block.props.body}
      </p>
    </section>
  );
}

