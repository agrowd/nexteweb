"use server";

import { cookies } from "next/headers";
import { z } from "zod";

const SetTenantSchema = z.object({
  tenantId: z.string().min(1)
});

export async function setActiveTenant(formData: FormData) {
  const parsed = SetTenantSchema.safeParse({
    tenantId: formData.get("tenantId")
  });
  if (!parsed.success) return;

  const cookieStore = await cookies();
  cookieStore.set("cms_tenant", parsed.data.tenantId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/"
  });
}

