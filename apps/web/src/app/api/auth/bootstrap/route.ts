import { prisma } from "@cms/db";
import { hash } from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";

const BodySchema = z.object({
  name: z.string().optional(),
  email: z.string().email(),
  password: z.string().min(8),
  tenantName: z.string().min(2)
});

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = BodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Datos inválidos (revisá email/contraseña/cliente)." },
        { status: 400 }
      );
    }

    const users = await prisma.user.count();
    if (users > 0) {
      return NextResponse.json(
        { error: "Bootstrap deshabilitado: ya existen usuarios." },
        { status: 403 }
      );
    }

    const passwordHash = await hash(parsed.data.password, 10);

    const created = await prisma.user.create({
      data: {
        email: parsed.data.email,
        name: parsed.data.name,
        password: passwordHash,
        memberships: {
          create: {
            role: "admin",
            tenant: {
              create: {
                name: parsed.data.tenantName,
                sites: {
                  create: {
                    name: "Sitio principal",
                    subdomain: "demo",
                    pages: {
                      create: {
                        slug: "inicio",
                        title: "Inicio",
                        status: "draft",
                        contents: {
                          create: {
                            version: 1,
                            content: {
                              version: 1,
                              blocks: [
                                {
                                  id: "hero-1",
                                  type: "hero",
                                  props: {
                                    heading: "Tu landing en minutos",
                                    subheading:
                                      "Editor por bloques + publicación por subdominio.",
                                    primaryCtaLabel: "Empezar",
                                    primaryCtaHref: "#"
                                  }
                                },
                                {
                                  id: "text-1",
                                  type: "text",
                                  props: {
                                    title: "¿Qué es esto?",
                                    body: "Un CMS simple para armar landings con bloques y publicarlas."
                                  }
                                }
                              ]
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    });

    return NextResponse.json({ userId: created.id });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Error inesperado en bootstrap";
    return NextResponse.json(
      {
        error:
          "Error de servidor al crear el usuario. Revisá DATABASE_URL y que Postgres esté corriendo.",
        detail: message
      },
      { status: 500 }
    );
  }
}

