"use client";

import { RenderBlocks } from "@/components/blocks/RenderBlocks";
import {
  BlockSchema,
  type Block,
  type PageContent,
  PageContentSchema
} from "@cms/shared";
import { useEffect, useMemo, useState } from "react";

type PageInfo = {
  id: string;
  title: string;
  slug: string;
  status: string;
  siteId: string;
};

type AssetItem = { id: string; url: string };

function newId(prefix: string) {
  return `${prefix}-${Math.random().toString(16).slice(2)}`;
}

function normalize(input: unknown): PageContent {
  const parsed = PageContentSchema.safeParse(input);
  if (parsed.success) return parsed.data;
  return { version: 1, blocks: [] };
}

export function PageEditor({
  page,
  initialContent
}: {
  page: PageInfo;
  initialContent: unknown;
}) {
  const [content, setContent] = useState<PageContent>(() =>
    normalize(initialContent)
  );
  const [selectedId, setSelectedId] = useState<string | null>(
    content.blocks[0]?.id ?? null
  );
  const selected = useMemo(
    () => content.blocks.find((b) => b.id === selectedId) ?? null,
    [content.blocks, selectedId]
  );

  const [assets, setAssets] = useState<AssetItem[]>([]);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const res = await fetch(`/api/admin/sites/${page.siteId}/assets`);
      if (!res.ok) return;
      const data = (await res.json()) as { assets?: AssetItem[] };
      if (!cancelled) setAssets(data.assets ?? []);
    })();
    return () => {
      cancelled = true;
    };
  }, [page.siteId]);

  async function saveDraft() {
    const res = await fetch(`/api/admin/pages/${page.id}/content`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ content })
    });
    if (!res.ok) throw new Error("No se pudo guardar el borrador.");
  }

  async function publish() {
    const res = await fetch(`/api/admin/pages/${page.id}/publish`, {
      method: "POST"
    });
    if (!res.ok) throw new Error("No se pudo publicar.");
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-sm text-black/60">Editar página</div>
          <h1 className="text-2xl font-semibold tracking-tight">{page.title}</h1>
          <div className="mt-1 text-xs text-black/60">
            /{page.slug} · {page.status}
          </div>
        </div>
        <div className="flex gap-2">
          <button
            className="rounded-xl border border-black/15 px-4 py-2 text-sm font-medium hover:bg-black/5"
            type="button"
            onClick={async () => {
              await saveDraft();
              alert("Borrador guardado.");
            }}
          >
            Guardar borrador
          </button>
          <button
            className="rounded-xl bg-black px-4 py-2 text-sm font-medium text-white hover:bg-black/90"
            type="button"
            onClick={async () => {
              await publish();
              alert("Publicado.");
            }}
          >
            Publicar
          </button>
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-[260px_1fr_320px]">
        <aside className="rounded-2xl border border-black/10 bg-white p-4">
          <div className="flex items-center justify-between">
            <div className="text-sm font-semibold">Bloques</div>
            <div className="flex gap-2">
              <button
                className="rounded-lg border border-black/15 px-2 py-1 text-xs hover:bg-black/5"
                type="button"
                onClick={() => {
                  const block: Block = {
                    id: newId("text"),
                    type: "text",
                    props: { title: "Título", body: "Texto..." }
                  };
                  setContent((c) => ({ ...c, blocks: [...c.blocks, block] }));
                  setSelectedId(block.id);
                }}
              >
                + Texto
              </button>
              <button
                className="rounded-lg border border-black/15 px-2 py-1 text-xs hover:bg-black/5"
                type="button"
                onClick={() => {
                  const firstAsset = assets[0]?.id;
                  const block: Block = {
                    id: newId("image"),
                    type: "image",
                    props: { assetId: firstAsset ?? "asset-id", alt: "" }
                  };
                  setContent((c) => ({ ...c, blocks: [...c.blocks, block] }));
                  setSelectedId(block.id);
                }}
              >
                + Imagen
              </button>
            </div>
          </div>

          <ul className="mt-3 space-y-2">
            {content.blocks.map((b, idx) => (
              <li key={b.id}>
                <button
                  type="button"
                  className={`w-full rounded-xl border px-3 py-2 text-left text-sm ${
                    b.id === selectedId
                      ? "border-black/30 bg-black/[0.03]"
                      : "border-black/10 hover:bg-black/[0.02]"
                  }`}
                  onClick={() => setSelectedId(b.id)}
                >
                  <div className="font-medium">{b.type}</div>
                  <div className="text-xs text-black/60">#{idx + 1}</div>
                </button>

                <div className="mt-2 flex gap-2">
                  <button
                    className="rounded-lg border border-black/10 px-2 py-1 text-xs hover:bg-black/5 disabled:opacity-40"
                    type="button"
                    disabled={idx === 0}
                    onClick={() => {
                      setContent((c) => {
                        const blocks = [...c.blocks];
                        const tmp = blocks[idx - 1];
                        blocks[idx - 1] = blocks[idx];
                        blocks[idx] = tmp;
                        return { ...c, blocks };
                      });
                    }}
                  >
                    ↑
                  </button>
                  <button
                    className="rounded-lg border border-black/10 px-2 py-1 text-xs hover:bg-black/5 disabled:opacity-40"
                    type="button"
                    disabled={idx === content.blocks.length - 1}
                    onClick={() => {
                      setContent((c) => {
                        const blocks = [...c.blocks];
                        const tmp = blocks[idx + 1];
                        blocks[idx + 1] = blocks[idx];
                        blocks[idx] = tmp;
                        return { ...c, blocks };
                      });
                    }}
                  >
                    ↓
                  </button>
                  <button
                    className="rounded-lg border border-red-200 bg-red-50 px-2 py-1 text-xs text-red-800 hover:bg-red-100"
                    type="button"
                    onClick={() => {
                      setContent((c) => {
                        const blocks = c.blocks.filter((x) => x.id !== b.id);
                        return { ...c, blocks };
                      });
                      if (selectedId === b.id) setSelectedId(null);
                    }}
                  >
                    Borrar
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </aside>

        <section className="rounded-2xl border border-black/10 bg-white">
          <div className="border-b border-black/10 px-4 py-3 text-sm font-semibold">
            Preview
          </div>
          <div className="min-h-[60vh]">
            <RenderBlocks content={content} />
          </div>
        </section>

        <aside className="rounded-2xl border border-black/10 bg-white p-4">
          <div className="text-sm font-semibold">Propiedades</div>
          {!selected ? (
            <p className="mt-2 text-sm text-black/60">
              Seleccioná un bloque para editar.
            </p>
          ) : (
            <BlockInspector
              block={selected}
              assets={assets}
              siteId={page.siteId}
              onChange={(next) => {
                const parsed = BlockSchema.safeParse(next);
                if (!parsed.success) return;
                setContent((c) => ({
                  ...c,
                  blocks: c.blocks.map((b) => (b.id === selected.id ? parsed.data : b))
                }));
              }}
            />
          )}
        </aside>
      </div>
    </div>
  );
}

function Input({
  label,
  value,
  onChange
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="block">
      <div className="text-xs font-medium text-black/70">{label}</div>
      <input
        className="mt-1 w-full rounded-xl border border-black/15 px-3 py-2 text-sm outline-none focus:border-black/30"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

function TextArea({
  label,
  value,
  onChange
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="block">
      <div className="text-xs font-medium text-black/70">{label}</div>
      <textarea
        className="mt-1 w-full resize-y rounded-xl border border-black/15 px-3 py-2 text-sm outline-none focus:border-black/30"
        rows={6}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

function BlockInspector({
  block,
  assets,
  siteId,
  onChange
}: {
  block: Block;
  assets: AssetItem[];
  siteId: string;
  onChange: (next: Block) => void;
}) {
  if (block.type === "hero") {
    return (
      <div className="mt-3 space-y-3">
        <Input
          label="Heading"
          value={block.props.heading}
          onChange={(heading) => onChange({ ...block, props: { ...block.props, heading } })}
        />
        <TextArea
          label="Subheading"
          value={block.props.subheading ?? ""}
          onChange={(subheading) =>
            onChange({
              ...block,
              props: { ...block.props, subheading: subheading || undefined }
            })
          }
        />
        <Input
          label="CTA principal (label)"
          value={block.props.primaryCtaLabel ?? ""}
          onChange={(primaryCtaLabel) =>
            onChange({
              ...block,
              props: { ...block.props, primaryCtaLabel: primaryCtaLabel || undefined }
            })
          }
        />
        <Input
          label="CTA principal (href)"
          value={block.props.primaryCtaHref ?? ""}
          onChange={(primaryCtaHref) =>
            onChange({
              ...block,
              props: { ...block.props, primaryCtaHref: primaryCtaHref || undefined }
            })
          }
        />
      </div>
    );
  }

  if (block.type === "text") {
    return (
      <div className="mt-3 space-y-3">
        <Input
          label="Título"
          value={block.props.title ?? ""}
          onChange={(title) =>
            onChange({ ...block, props: { ...block.props, title: title || undefined } })
          }
        />
        <TextArea
          label="Cuerpo"
          value={block.props.body}
          onChange={(body) => onChange({ ...block, props: { ...block.props, body } })}
        />
      </div>
    );
  }

  if (block.type === "button") {
    return (
      <div className="mt-3 space-y-3">
        <Input
          label="Label"
          value={block.props.label}
          onChange={(label) => onChange({ ...block, props: { ...block.props, label } })}
        />
        <Input
          label="Href"
          value={block.props.href}
          onChange={(href) => onChange({ ...block, props: { ...block.props, href } })}
        />
      </div>
    );
  }

  if (block.type === "image") {
    return (
      <div className="mt-3 space-y-3">
        <label className="block">
          <div className="text-xs font-medium text-black/70">Asset</div>
          <select
            className="mt-1 w-full rounded-xl border border-black/15 bg-white px-3 py-2 text-sm outline-none focus:border-black/30"
            value={block.props.assetId}
            onChange={(e) =>
              onChange({ ...block, props: { ...block.props, assetId: e.target.value } })
            }
          >
            {assets.length === 0 ? (
              <option value={block.props.assetId}>
                (Sin assets) {block.props.assetId}
              </option>
            ) : null}
            {assets.map((a) => (
              <option key={a.id} value={a.id}>
                {a.id}
              </option>
            ))}
          </select>
        </label>
        <Input
          label="Alt"
          value={block.props.alt ?? ""}
          onChange={(alt) =>
            onChange({ ...block, props: { ...block.props, alt: alt || undefined } })
          }
        />
        <Input
          label="Caption"
          value={block.props.caption ?? ""}
          onChange={(caption) =>
            onChange({
              ...block,
              props: { ...block.props, caption: caption || undefined }
            })
          }
        />
        <a
          className="inline-block text-sm underline underline-offset-4 text-black/70"
          href={`/admin/sites/${siteId}/assets`}
        >
          Subir/ver assets
        </a>
      </div>
    );
  }

  return (
    <div className="mt-2 text-sm text-black/60">
      Este bloque todavía no tiene editor de propiedades en el MVP.
    </div>
  );
}

