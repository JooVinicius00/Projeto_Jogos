"use client";

import { useState } from "react";

const HALVES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

/** Half-star picker; submits an integer 0..10 under the given field name. */
export function RatingInput({ name = "rating" }: { name?: string }) {
  const [value, setValue] = useState(0);
  const [hover, setHover] = useState(0);
  const shown = hover || value;

  return (
    <div className="flex items-center gap-2">
      <input type="hidden" name={name} value={value} />
      <div className="flex" onMouseLeave={() => setHover(0)}>
        {HALVES.map((half) => (
          <button
            key={half}
            type="button"
            aria-label={`${half / 2} estrelas`}
            onMouseEnter={() => setHover(half)}
            onClick={() => setValue(value === half ? 0 : half)}
            className="relative h-7 w-3.5 overflow-hidden"
          >
            <span
              className={`pointer-events-none absolute top-0 text-2xl leading-7 ${
                half % 2 === 1 ? "left-0" : "-left-3.5"
              } ${shown >= half ? "text-emerald-400" : "text-white/20"}`}
            >
              ★
            </span>
          </button>
        ))}
      </div>
      <span className="text-sm text-white/50">
        {value ? `${value / 2}/5` : "sem nota"}
      </span>
    </div>
  );
}
