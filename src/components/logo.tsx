/** Yellow tile with a speed-gauge mark. */
export function LogoMark({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#F6EA5C" />
      <path d="M8 21a8 8 0 0 1 16 0" stroke="#111" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M16 21l4.5-5" stroke="#111" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ size = 24 }: { size?: number }) {
  return (
    <span className="flex items-center gap-2 font-display text-[15px] font-extrabold">
      <LogoMark size={size} />
      FitScore
    </span>
  );
}
