import { getToken } from "next-auth/jwt";
import type { NextRequest } from "next/server";

export async function requireUserId(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  const userId = token?.userId;
  if (!userId) return null;
  return String(userId);
}

