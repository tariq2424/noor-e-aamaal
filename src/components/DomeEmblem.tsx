// Chhota Gumbad-e-Khazra ka nishaan. Page ke title ke saath aur khali screen par lagta hai.

export default function DomeEmblem({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
      <line x1="16" y1="3" x2="16" y2="8" stroke="#b8912f" strokeWidth="2" strokeLinecap="round" />
      <circle cx="16" cy="3" r="1.8" fill="#b8912f" />
      <path d="M5 24 A11 15 0 0 1 27 24 Z" fill="#12915a" />
      <rect x="4" y="24" width="24" height="3" rx="1" fill="#b8912f" />
      <rect x="6" y="27" width="20" height="2" fill="#e3efe8" />
    </svg>
  );
}
