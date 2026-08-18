import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import type { User } from "@prisma/client";

const COOKIE = "gd_user";

/**
 * Demo-grade identity: the username is kept in a cookie and there are no
 * passwords. Replace with a real auth provider before deploying publicly.
 */
export async function getCurrentUser(): Promise<User | null> {
  const username = cookies().get(COOKIE)?.value;
  if (!username) return null;
  return prisma.user.findUnique({ where: { username } });
}

export function setSessionCookie(username: string) {
  cookies().set(COOKIE, username, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export function clearSessionCookie() {
  cookies().delete(COOKIE);
}

export function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase().replace(/[^a-z0-9_]/g, "");
}
