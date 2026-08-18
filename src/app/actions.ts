"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { getOrCreateGame } from "@/lib/games";
import {
  clearSessionCookie,
  getCurrentUser,
  normalizeUsername,
  setSessionCookie,
} from "@/lib/session";

export type FormState = { error?: string };

const loginSchema = z.object({
  username: z.string().min(3, "Usuário precisa de ao menos 3 caracteres"),
  name: z.string().max(60).optional(),
});

export async function login(_state: FormState, formData: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse({
    username: normalizeUsername(String(formData.get("username") ?? "")),
    name: String(formData.get("name") ?? ""),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const { username } = parsed.data;
  const name = parsed.data.name?.trim() || username;

  await prisma.user.upsert({
    where: { username },
    update: {},
    create: { username, name },
  });

  setSessionCookie(username);
  redirect(`/u/${username}`);
}

export async function logout() {
  clearSessionCookie();
  redirect("/");
}

const entrySchema = z.object({
  slug: z.string().min(1),
  rating: z.coerce.number().int().min(0).max(10),
  review: z.string().max(5000),
  status: z.enum(["playing", "played", "completed", "abandoned", "backlog"]),
  playedOn: z.string(),
  spoiler: z.boolean(),
  liked: z.boolean(),
  replay: z.boolean(),
});

export async function createEntry(_state: FormState, formData: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Entre para registrar um jogo." };

  const parsed = entrySchema.safeParse({
    slug: formData.get("slug"),
    rating: formData.get("rating") ?? 0,
    review: String(formData.get("review") ?? ""),
    status: formData.get("status"),
    playedOn: String(formData.get("playedOn") ?? ""),
    spoiler: formData.get("spoiler") === "on",
    liked: formData.get("liked") === "on",
    replay: formData.get("replay") === "on",
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const game = await getOrCreateGame(parsed.data.slug);
  if (!game) return { error: "Jogo não encontrado." };

  const playedOn = parsed.data.playedOn ? new Date(parsed.data.playedOn) : new Date();
  if (Number.isNaN(playedOn.getTime())) return { error: "Data inválida." };

  await prisma.entry.create({
    data: {
      userId: user.id,
      gameId: game.id,
      rating: parsed.data.rating > 0 ? parsed.data.rating : null,
      review: parsed.data.review.trim(),
      status: parsed.data.status,
      spoiler: parsed.data.spoiler,
      liked: parsed.data.liked,
      replay: parsed.data.replay,
      playedOn,
    },
  });

  revalidatePath("/");
  revalidatePath(`/games/${game.slug}`);
  revalidatePath(`/u/${user.username}`);
  return {};
}

export async function deleteEntry(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) return;

  const id = String(formData.get("id") ?? "");
  await prisma.entry.deleteMany({ where: { id, userId: user.id } });

  revalidatePath("/");
  revalidatePath(`/u/${user.username}`);
}
