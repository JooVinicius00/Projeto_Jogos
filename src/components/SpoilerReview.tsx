"use client";

import { useState } from "react";

export function SpoilerReview({ review, spoiler }: { review: string; spoiler: boolean }) {
  const [revealed, setRevealed] = useState(false);

  if (spoiler && !revealed) {
    return (
      <button
        onClick={() => setRevealed(true)}
        className="rounded bg-white/10 px-3 py-2 text-sm text-white/60 hover:text-white"
      >
        Contém spoilers — clique para ler
      </button>
    );
  }

  return <p className="whitespace-pre-wrap">{review}</p>;
}
