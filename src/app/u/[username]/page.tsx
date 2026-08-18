import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { EntryCard, STATUS_LABEL } from "@/components/EntryCard";
import { Stars } from "@/components/Stars";

export const dynamic = "force-dynamic";

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg bg-white/5 px-4 py-3 ring-1 ring-white/10">
      <div className="text-xl font-bold">{value}</div>
      <div className="text-xs uppercase tracking-wide text-white/50">{label}</div>
    </div>
  );
}

export default async function ProfilePage({ params }: { params: { username: string } }) {
  const profile = await prisma.user.findUnique({ where: { username: params.username } });
  if (!profile) notFound();

  const [viewer, entries] = await Promise.all([
    getCurrentUser(),
    prisma.entry.findMany({
      where: { userId: profile.id },
      orderBy: { playedOn: "desc" },
      include: { game: true },
    }),
  ]);

  const rated = entries.filter((e) => e.rating);
  const average = rated.length
    ? rated.reduce((sum, e) => sum + (e.rating ?? 0), 0) / rated.length
    : 0;
  const thisYear = entries.filter(
    (e) => e.playedOn.getFullYear() === new Date().getFullYear(),
  ).length;

  const byStatus = entries.reduce<Record<string, number>>((acc, e) => {
    acc[e.status] = (acc[e.status] ?? 0) + 1;
    return acc;
  }, {});

  const genreCount = entries.reduce<Record<string, number>>((acc, e) => {
    for (const genre of e.game.genres.split(",").map((g) => g.trim()).filter(Boolean)) {
      acc[genre] = (acc[genre] ?? 0) + 1;
    }
    return acc;
  }, {});
  const topGenres = Object.entries(genreCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-bold">{profile.name}</h1>
        <p className="text-white/50">@{profile.username}</p>
        {profile.bio && <p className="mt-2 text-white/70">{profile.bio}</p>}
      </header>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Registros" value={entries.length} />
        <Stat label={`Em ${new Date().getFullYear()}`} value={thisYear} />
        <Stat label="Curtidos" value={entries.filter((e) => e.liked).length} />
        <Stat
          label="Nota média"
          value={rated.length ? (average / 2).toFixed(1) : "—"}
        />
      </div>

      {topGenres.length > 0 && (
        <section>
          <h2 className="mb-2 text-lg font-semibold">Gêneros favoritos</h2>
          <div className="flex flex-wrap gap-2">
            {topGenres.map(([genre, count]) => (
              <span key={genre} className="rounded-full bg-white/10 px-3 py-1 text-sm">
                {genre} <span className="text-white/50">{count}</span>
              </span>
            ))}
          </div>
        </section>
      )}

      {Object.keys(byStatus).length > 0 && (
        <section>
          <h2 className="mb-2 text-lg font-semibold">Por status</h2>
          <div className="flex flex-wrap gap-2 text-sm">
            {Object.entries(byStatus).map(([status, count]) => (
              <span key={status} className="rounded bg-white/5 px-3 py-1 ring-1 ring-white/10">
                {STATUS_LABEL[status] ?? status}: {count}
              </span>
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="mb-3 flex items-baseline gap-3">
          <h2 className="text-lg font-semibold">Diário</h2>
          {rated.length > 0 && <Stars value={Math.round(average)} />}
        </div>
        {entries.length === 0 ? (
          <p className="text-white/50">Nenhum jogo registrado ainda.</p>
        ) : (
          <div className="space-y-3">
            {entries.map((entry) => (
              <EntryCard key={entry.id} entry={entry} canDelete={viewer?.id === profile.id} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
