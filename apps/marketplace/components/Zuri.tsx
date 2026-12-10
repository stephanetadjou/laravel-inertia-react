/**
 * Zuri (« belle » en swahili) : la mascotte de la recherche Belyah.
 * Une jeune femme souriante, foulard émeraude noué, créoles dorées, fond sable (thème Émeraude et sable).
 */
export function Zuri({ className = 'h-12 w-12' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label="Zuri">
      <defs>
        <clipPath id="zuri-round"><circle cx="32" cy="32" r="32" /></clipPath>
        <linearGradient id="zuri-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F6E3BC" /><stop offset="1" stopColor="#E8C07D" /></linearGradient>
        <linearGradient id="zuri-wrap" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#16807A" /><stop offset="1" stopColor="#0F3D3E" /></linearGradient>
      </defs>
      <g clipPath="url(#zuri-round)">
        <rect width="64" height="64" fill="url(#zuri-bg)" />
        <circle cx="52" cy="12" r="10" fill="#fff" opacity="0.35" />
        {/* Cheveux en volume derrière le visage */}
        <ellipse cx="32" cy="30" rx="19" ry="18" fill="#1E1412" />
        {/* Cou et tenue émeraude, col en V doré */}
        <path d="M27.5 41h9v9h-9z" fill="#6B3E1F" />
        <path d="M8 64c2-10 11-15 24-15s22 5 24 15z" fill="#16807A" />
        <path d="M25 49l7 7 7-7" stroke="#E8C07D" strokeWidth="1.8" fill="none" strokeLinejoin="round" />
        {/* Visage */}
        <ellipse cx="32" cy="32" rx="12" ry="13.5" fill="#8A5429" />
        {/* Foulard noué, pointes sur le côté */}
        <path d="M18 25c1-11 8-16 14-16s13 5 14 16c-4-4-9-6-14-6s-10 2-14 6z" fill="url(#zuri-wrap)" />
        <path d="M21 19q11-6 22 0" stroke="#E8C07D" strokeWidth="1.2" fill="none" strokeLinecap="round" />
        <path d="M41 12q8-5 10 1q-5 1-8 4z" fill="#16807A" />
        <path d="M43 14q6 1 6 7q-4-2-7-3z" fill="#0F3D3E" />
        {/* Créoles dorées */}
        <circle cx="19.8" cy="38" r="3" fill="none" stroke="#E8C07D" strokeWidth="1.5" />
        <circle cx="44.2" cy="38" r="3" fill="none" stroke="#E8C07D" strokeWidth="1.5" />
        {/* Sourcils, yeux rieurs */}
        <path d="M24.5 27q3-1.8 6 0M33.5 27q3-1.8 6 0" stroke="#1E1412" strokeWidth="1.3" fill="none" strokeLinecap="round" />
        <path d="M25 31q2.6-2.3 5.2 0M33.8 31q2.6-2.3 5.2 0" stroke="#1E1412" strokeWidth="1.7" fill="none" strokeLinecap="round" />
        {/* Joues, nez, sourire */}
        <ellipse cx="25.2" cy="36" rx="2.4" ry="1.4" fill="#E07A5F" opacity="0.45" />
        <ellipse cx="38.8" cy="36" rx="2.4" ry="1.4" fill="#E07A5F" opacity="0.45" />
        <path d="M30.8 34q1.2 0.9 2.4 0" stroke="#5A3218" strokeWidth="1" fill="none" strokeLinecap="round" />
        <path d="M27 38.3q5 5 10 0z" fill="#fff" stroke="#9E3B4C" strokeWidth="1.5" strokeLinejoin="round" />
        {/* Petite étoile : l'assistante */}
        <path d="M53 44l1.2 2.8 2.8 1.2-2.8 1.2-1.2 2.8-1.2-2.8-2.8-1.2 2.8-1.2z" fill="#fff" />
      </g>
    </svg>
  );
}
