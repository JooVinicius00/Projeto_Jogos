import { searchGames, usingRawg } from "@/lib/games";
import { GameCard } from "@/components/GameCard";

export const dynamic = "force-dynamic";

export default async function GamesPage({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  const query = searchParams.q ?? "";
  const games = await searchGames(query);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Buscar jogos</h1>
        {!usingRawg() && (
          <p className="mt-1 text-sm text-white/50">
            Usando o catálogo local de exemplo. Defina RAWG_API_KEY para buscar o catálogo completo.
          </p>
        )}
      </div>

      <form className="flex gap-2">
        <input
          name="q"
          defaultValue={query}
          placeholder="Ex.: Hollow Knight"
          className="w-full rounded bg-white/5 px-3 py-2 ring-1 ring-white/15 placeholder:text-white/30"
        />
        <button className="rounded bg-emerald-500 px-4 py-2 font-medium text-black hover:bg-emerald-400">
          Buscar
        </button>
      </form>

      {games.length === 0 ? (
        <p className="text-white/50">Nenhum jogo encontrado para &quot;{query}&quot;.</p>
      ) : (
        <div className="grid grid-cols-3 gap-4 sm:grid-cols-4 md:grid-cols-6">
          {games.map((g) => (
            <GameCard key={g.externalId} {...g} />
          ))}
        </div>
      )}
    </div>
  );
}
