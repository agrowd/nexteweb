import type { FaqBlockSchema } from "@cms/shared";
import type { z } from "zod";

type FaqBlock = z.infer<typeof FaqBlockSchema>;

export function FaqBlock({ block }: { block: FaqBlock }) {
  return (
    <section className="mx-auto max-w-5xl px-6 py-10">
      {block.props.title ? (
        <h2 className="text-xl font-semibold tracking-tight">
          {block.props.title}
        </h2>
      ) : null}
      <div className="mt-4 space-y-3">
        {block.props.items.map((item, idx) => (
          <details
            key={idx}
            className="rounded-2xl border border-black/10 bg-white p-4"
          >
            <summary className="cursor-pointer select-none font-medium">
              {item.q}
            </summary>
            <div className="mt-2 whitespace-pre-wrap text-sm text-black/70">
              {item.a}
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}

