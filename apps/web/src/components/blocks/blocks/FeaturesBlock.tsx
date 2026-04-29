import type { FeaturesBlockSchema } from "@cms/shared";
import type { z } from "zod";

type FeaturesBlock = z.infer<typeof FeaturesBlockSchema>;

export function FeaturesBlock({ block }: { block: FeaturesBlock }) {
  return (
    <section className="mx-auto max-w-5xl px-6 py-10">
      {block.props.title ? (
        <h2 className="text-xl font-semibold tracking-tight">
          {block.props.title}
        </h2>
      ) : null}
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {block.props.items.map((item, idx) => (
          <div
            key={idx}
            className="rounded-2xl border border-black/10 bg-white p-4"
          >
            <div className="font-medium">{item.title}</div>
            {item.description ? (
              <div className="mt-1 text-sm text-black/70">
                {item.description}
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </section>
  );
}

