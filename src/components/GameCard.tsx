import Image from "next/image";
import Link from "next/link";

export function GameCard({
  slug,
  name,
  coverUrl,
  released,
}: {
  slug: string;
  name: string;
  coverUrl: string | null;
  released?: string | null;
}) {
  return (
    <Link href={`/games/${slug}`} className="group block">
      <div className="relative aspect-[3/4] overflow-hidden rounded-md bg-white/5 ring-1 ring-white/10 group-hover:ring-emerald-400/70">
        {coverUrl ? (
          <Image
            src={coverUrl}
            alt={name}
            fill
            sizes="(max-width: 768px) 33vw, 180px"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center p-2 text-center text-xs text-white/40">
            {name}
          </div>
        )}
      </div>
      <p className="mt-2 line-clamp-2 text-sm text-white/80 group-hover:text-white">{name}</p>
      {released && <p className="text-xs text-white/40">{released.slice(0, 4)}</p>}
    </Link>
  );
}
