import Image from "next/image";
import Link from "next/link";
import type { Entry, Game, User } from "@prisma/client";
import { Stars } from "@/components/Stars";
import { SpoilerReview } from "@/components/SpoilerReview";
import { deleteEntry } from "@/app/actions";

export const STATUS_LABEL: Record<string, string> = {
  playing: "Jogando",
  played: "Jogado",
  completed: "Zerado",
  abandoned: "Abandonado",
  backlog: "Quero jogar",
};

export function EntryCard({
  entry,
  showUser = false,
  canDelete = false,
}: {
  entry: Entry & { game: Game; user?: User };
  showUser?: boolean;
  canDelete?: boolean;
}) {
  return (
    <article className="flex gap-4 rounded-lg bg-white/5 p-4 ring-1 ring-white/10">
      <Link href={`/games/${entry.game.slug}`} className="shrink-0">
        <div className="relative h-28 w-20 overflow-hidden rounded bg-white/5">
          {entry.game.coverUrl && (
            <Image
              src={entry.game.coverUrl}
              alt={entry.game.name}
              fill
              sizes="80px"
              className="object-cover"
            />
          )}
        </div>
      </Link>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2">
          <Link href={`/games/${entry.game.slug}`} className="font-semibold hover:text-emerald-400">
            {entry.game.name}
          </Link>
          {entry.game.released && (
            <span className="text-sm text-white/40">{entry.game.released.slice(0, 4)}</span>
          )}
        </div>

        {showUser && entry.user && (
          <Link href={`/u/${entry.user.username}`} className="text-sm text-white/50 hover:text-white">
            por @{entry.user.username}
          </Link>
        )}

        <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-white/60">
          {entry.rating ? <Stars value={entry.rating} /> : <span>sem nota</span>}
          <span className="rounded bg-white/10 px-2 py-0.5 text-xs">
            {STATUS_LABEL[entry.status] ?? entry.status}
          </span>
          {entry.liked && <span className="text-rose-400">♥</span>}
          {entry.replay && <span title="Rejogada">↻</span>}
          <span>{entry.playedOn.toISOString().slice(0, 10)}</span>
        </div>

        {entry.review && (
          <div className="mt-2 text-sm text-white/80">
            <SpoilerReview review={entry.review} spoiler={entry.spoiler} />
          </div>
        )}
      </div>

      {canDelete && (
        <form action={deleteEntry} className="self-start">
          <input type="hidden" name="id" value={entry.id} />
          <button className="text-xs text-white/40 hover:text-rose-400">excluir</button>
        </form>
      )}
    </article>
  );
}
