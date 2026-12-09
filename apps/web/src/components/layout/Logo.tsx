import Link from "next/link";

/** Meridian mark: a globe-like circle crossed by a meridian arc. Own design. */
export function Logo({ light = false }: { light?: boolean }) {
  const text = light ? "text-white" : "text-navy-900";
  return (
    <Link href="/" className={`flex items-center gap-2.5 shrink-0 ${light ? "text-navy-100" : "text-ink"}`} aria-label="Meridian Demo Bank home">
      <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
        <circle cx="18" cy="18" r="16" fill={light ? "#fff" : "#0a2240"} />
        <path d="M18 3c-5.5 4-8 9-8 15s2.5 11 8 15" fill="none" stroke="#00a69c" strokeWidth="3" strokeLinecap="round" />
        <path d="M18 3c5.5 4 8 9 8 15s-2.5 11-8 15" fill="none" stroke={light ? "#0a2240" : "#fff"} strokeWidth="2" strokeLinecap="round" opacity=".7" />
        <path d="M4 18h28" stroke="#f2b233" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <span className="leading-none">
        <span className={`block text-xl font-extrabold tracking-tight ${text}`}>Meridian</span>
        <span className={`block text-[10px] font-semibold uppercase tracking-[0.18em] ${light ? "text-teal-100" : "text-teal-600"}`}>
          Demo Bank
        </span>
      </span>
    </Link>
  );
}
