/**
 * Zuri (« belle » en swahili) : la mascotte de la recherche ConnectlyX.
 * Une jeune femme souriante, chignon de tresses, boucles d'oreilles dorées.
 */
export function Zuri({ className = 'h-12 w-12' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label="Zuri">
      <defs>
        <clipPath id="zuri-round"><circle cx="32" cy="32" r="32" /></clipPath>
      </defs>
      <g clipPath="url(#zuri-round)">
        <rect width="64" height="64" fill="#FCE7F1" />
        {/* Chignon de tresses, haut et soigné */}
        <ellipse cx="32" cy="10" rx="13" ry="9" fill="#2B1A3D" />
        <path d="M22 9q10 -5 20 0M21 13q11 -5 22 0M24 5q8 -4 16 0" stroke="#4A3159" strokeWidth="1.2" fill="none" strokeLinecap="round" />
        <rect x="27.5" y="16" width="9" height="3" rx="1.5" fill="#F2B705" />
        {/* Cheveux tirés autour du visage */}
        <path d="M16 30c0-11 7-15 16-15s16 4 16 15c-2-6-7-9-16-9s-14 3-16 9z" fill="#2B1A3D" />
        {/* Cou et épaules */}
        <path d="M27 42h10v8h-10z" fill="#7A4A26" />
        <path d="M10 64c2-10 10-15 22-15s20 5 22 15z" fill="#E8590C" />
        <path d="M24 50q8 6 16 0" stroke="#F2B705" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        {/* Visage */}
        <ellipse cx="32" cy="32" rx="12.5" ry="14" fill="#8D5524" />
        <ellipse cx="19.6" cy="33" rx="2.2" ry="3" fill="#8D5524" />
        <ellipse cx="44.4" cy="33" rx="2.2" ry="3" fill="#8D5524" />
        {/* Boucles d'oreilles */}
        <circle cx="19.4" cy="39" r="2.6" fill="none" stroke="#F2B705" strokeWidth="1.3" />
        <circle cx="44.6" cy="39" r="2.6" fill="none" stroke="#F2B705" strokeWidth="1.3" />
        {/* Sourcils, yeux rieurs et cils */}
        <path d="M24.5 26.5q3-2 6 0M33.5 26.5q3-2 6 0" stroke="#2B1A3D" strokeWidth="1.3" fill="none" strokeLinecap="round" />
        <path d="M24.8 30.6q2.7-2.4 5.4 0M33.8 30.6q2.7-2.4 5.4 0" stroke="#2B1A3D" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <path d="M24.6 30l-1-1M39.4 30l1-1" stroke="#2B1A3D" strokeWidth="1" strokeLinecap="round" />
        {/* Joues et sourire */}
        <ellipse cx="25" cy="36" rx="2.6" ry="1.6" fill="#E64BA0" opacity="0.35" />
        <ellipse cx="39" cy="36" rx="2.6" ry="1.6" fill="#E64BA0" opacity="0.35" />
        <path d="M30.6 33.5q1.4 1 2.8 0" stroke="#5E3417" strokeWidth="1" fill="none" strokeLinecap="round" />
        <path d="M26.5 38q5.5 5.5 11 0z" fill="#fff" stroke="#B83266" strokeWidth="1.6" strokeLinejoin="round" />
      </g>
    </svg>
  );
}
