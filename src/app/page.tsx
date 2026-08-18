import Link from "next/link";
import { prisma } from "@/lib/db";
import { searchGames } from "@/lib/games";
import { EntryCard } from "@/components/EntryCard";
import { GameCard } from "@/components/GameCard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [entries, popular] = await Promise.all([
    prisma.entry.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      include: { game: true, user: true },
    }),
    searchGames(""),
  ]);

  return (
    <div className="space-y-10">
      <section className="rounded-lg bg-gradient-to-r from-emerald-500/15 to-transparent p-6 ring-1 ring-white/10">
        <h1 className="text-2xl font-bold">Seu diário de jogos</h1>
        <p className="mt-1 text-white/70">
          Registre o que jogou, dê notas de 0 a 5 e escreva resenhas.
        </p>
        <Link
          href="/games"
          className="mt-4 inline-block rounded bg-emerald-500 px-4 py-2 font-medium text-black hover:bg-emerald-400"
        >
          Buscar um jogo
        </Link>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Populares</h2>
        <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-6">
          {popular.slice(0, 12).map((g) => (
            <GameCard key={g.externalId} {...g} />
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Atividade recente</h2>
        {entries.length === 0 ? (
          <p className="text-white/50">Nada registrado ainda. Seja o primeiro.</p>
        ) : (
          <div className="space-y-3">
            {entries.map((entry) => (
              <EntryCard key={entry.id} entry={entry} showUser />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
