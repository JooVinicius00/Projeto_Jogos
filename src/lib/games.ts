import localGames from "@/data/games.json";
import { prisma } from "@/lib/db";
import type { Game } from "@prisma/client";

export type GameSummary = {
  externalId: string;
  slug: string;
  name: string;
  released: string | null;
  coverUrl: string | null;
  description: string;
  platforms: string;
  genres: string;
};

type RawgGame = {
  id: number;
  slug: string;
  name: string;
  released: string | null;
  background_image: string | null;
  description_raw?: string;
  platforms?: { platform: { name: string } }[];
  genres?: { name: string }[];
};

const RAWG_URL = "https://api.rawg.io/api";

function fromRawg(game: RawgGame): GameSummary {
  return {
    externalId: `rawg-${game.id}`,
    slug: game.slug,
    name: game.name,
    released: game.released,
    coverUrl: game.background_image,
    description: game.description_raw?.slice(0, 2000) ?? "",
    platforms: (game.platforms ?? []).map((p) => p.platform.name).join(", "),
    genres: (game.genres ?? []).map((g) => g.name).join(", "),
  };
}

function searchLocal(query: string): GameSummary[] {
  const q = query.trim().toLowerCase();
  const games = localGames as GameSummary[];
  if (!q) return games.slice(0, 12);
  return games.filter((g) => g.name.toLowerCase().includes(q)).slice(0, 20);
}

export function usingRawg(): boolean {
  return Boolean(process.env.RAWG_API_KEY);
}

export async function searchGames(query: string): Promise<GameSummary[]> {
  const key = process.env.RAWG_API_KEY;
  if (!key) return searchLocal(query);

  const url = query.trim()
    ? `${RAWG_URL}/games?key=${key}&search=${encodeURIComponent(query)}&page_size=20`
    : `${RAWG_URL}/games?key=${key}&ordering=-added&page_size=12`;

  const res = await fetch(url, { next: { revalidate: 3600 } });
  if (!res.ok) return searchLocal(query);
  const data = (await res.json()) as { results: RawgGame[] };
  return data.results.map(fromRawg);
}

async function fetchGameBySlug(slug: string): Promise<GameSummary | null> {
  const key = process.env.RAWG_API_KEY;
  if (!key) {
    return (localGames as GameSummary[]).find((g) => g.slug === slug) ?? null;
  }
  const res = await fetch(`${RAWG_URL}/games/${slug}?key=${key}`, {
    next: { revalidate: 3600 },
  });
  if (!res.ok) return null;
  return fromRawg((await res.json()) as RawgGame);
}

/** Returns the stored game for a slug, importing it from the catalog on first access. */
export async function getOrCreateGame(slug: string): Promise<Game | null> {
  const existing = await prisma.game.findUnique({ where: { slug } });
  if (existing) return existing;

  const summary = await fetchGameBySlug(slug);
  if (!summary) return null;

  return prisma.game.upsert({
    where: { externalId: summary.externalId },
    update: {},
    create: summary,
  });
}
