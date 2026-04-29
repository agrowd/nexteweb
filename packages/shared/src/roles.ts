import { z } from "zod";

export const RoleSchema = z.enum(["admin", "editor", "viewer"]);
export type Role = z.infer<typeof RoleSchema>;

