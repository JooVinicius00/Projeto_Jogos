/** Renders a rating stored in half-stars (1..10) as a 5-star row. */
export function Stars({ value, className = "" }: { value: number; className?: string }) {
  const percent = (value / 10) * 100;
  return (
    <span
      className={`relative inline-block select-none leading-none ${className}`}
      title={`${value / 2} de 5`}
      aria-label={`${value / 2} de 5 estrelas`}
    >
      <span className="text-white/20">★★★★★</span>
      <span
        className="absolute inset-0 overflow-hidden text-emerald-400"
        style={{ width: `${percent}%` }}
      >
        ★★★★★
      </span>
    </span>
  );
}
