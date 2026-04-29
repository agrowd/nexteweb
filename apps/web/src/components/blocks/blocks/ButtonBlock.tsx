import type { ButtonBlockSchema } from "@cms/shared";
import type { z } from "zod";

type ButtonBlock = z.infer<typeof ButtonBlockSchema>;

export function ButtonBlock({ block }: { block: ButtonBlock }) {
  const cls =
    block.props.variant === "secondary"
      ? "border border-black/15 hover:bg-black/5 text-black"
      : block.props.variant === "link"
        ? "underline underline-offset-4 text-black/80 hover:text-black"
        : "bg-black text-white hover:bg-black/90";

  return (
    <section className="mx-auto max-w-5xl px-6 py-10">
      <a
        className={`inline-flex items-center justify-center rounded-xl px-4 py-2 text-sm font-medium ${cls}`}
        href={block.props.href}
      >
        {block.props.label}
      </a>
    </section>
  );
}

