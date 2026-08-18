import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getOrCreateGame } from "@/lib/games";
import { getCurrentUser } from "@/lib/session";
import { EntryCard } from "@/components/EntryCard";
import { LogForm } from "@/components/LogForm";
import { Stars } from "@/components/Stars";

export const dynamic = "force-dynamic";

export default async function GamePage({ params }: { params: { slug: string } }) {
  const game = await getOrCreateGame(params.slug);
  if (!game) notFound();

  const [user, entries, agg] = await Promise.all([
    getCurrentUser(),
    prisma.entry.findMany({
      where: { gameId: game.id },
      orderBy: { createdAt: "desc" },
      include: { game: true, user: true },
    }),
    prisma.entry.aggregate({
      where: { gameId: game.id, rating: { not: null } },
      _avg: { rating: true },
      _count: { rating: true },
    }),
  ]);

  const average = agg._avg.rating ?? 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-6 sm:flex-row">
        <div className="relative aspect-[3/4] w-48 shrink-0 overflow-hidden rounded-md bg-white/5 ring-1 ring-white/10">
          {game.coverUrl && (
            <Image src={game.coverUrl} alt={game.name} fill sizes="192px" className="object-cover" />
          )}
        </div>

        <div className="min-w-0 space-y-3">
          <div>
            <h1 className="text-2xl font-bold">{game.name}</h1>
            {game.released && <p className="text-white/50">{game.released.slice(0, 4)}</p>}
          </div>

          <div className="flex items-center gap-3">
            {agg._count.rating > 0 ? (
              <>
                <Stars value={Math.round(average)} className="text-lg" />
                <span className="text-white/60">
                  {(average / 2).toFixed(1)} · {agg._count.rating} nota
                  {agg._count.rating > 1 ? "s" : ""}
                </span>
              </>
            ) : (
              <span className="text-white/50">Ainda sem notas</span>
            )}
          </div>

          {game.description && (
            <p className="max-w-2xl text-sm text-white/70">
              {game.description.slice(0, 600)}
              {game.description.length > 600 ? "..." : ""}
            </p>
          )}

          <dl className="text-sm text-white/60">
            {game.platforms && (
              <div>
                <dt className="inline font-medium text-white/80">Plataformas: </dt>
                <dd className="inline">{game.platforms}</dd>
              </div>
            )}
            {game.genres && (
              <div>
                <dt className="inline font-medium text-white/80">Gêneros: </dt>
                <dd className="inline">{game.genres}</dd>
              </div>
            )}
          </dl>
        </div>
      </div>

      {user ? (
        <LogForm slug={game.slug} />
      ) : (
        <p className="rounded-lg bg-white/5 p-4 text-white/70 ring-1 ring-white/10">
          <Link href="/login" className="text-emerald-400 hover:underline">
            Entre
          </Link>{" "}
          para registrar este jogo no seu diário.
        </p>
      )}

      <section>
        <h2 className="mb-3 text-lg font-semibold">Resenhas</h2>
        {entries.length === 0 ? (
          <p className="text-white/50">Nenhuma resenha ainda.</p>
        ) : (
          <div className="space-y-3">
            {entries.map((entry) => (
              <EntryCard
                key={entry.id}
                entry={entry}
                showUser
                canDelete={entry.userId === user?.id}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
