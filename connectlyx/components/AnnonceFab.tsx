'use client';

import Link from 'next/link';
import { Zuri } from '@/components/Zuri';
import { usePathname } from 'next/navigation';

/* Bouton flottant « Que cherchez-vous ? » (mégaphone) : le particulier publie son besoin, les pros proches répondent. Pages principales. */

// Pas sur la fiche entreprise : elle a sa propre barre d’action en bas.
// Zuri est sur toutes les pages ; un peu plus haut sur la vitrine (barre de réservation en bas).
const RAISED = /^\/(entreprise|reserver)/;

/** Bonhomme en pleine forme (bras levés, jambe pliée) : prendre soin de soi. */
export function Megaphone({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 64 64" className={className}>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="32" cy="12" r="6" fill="#E8590C" />
        <path d="M32 20v18" stroke="#2B1A3D" strokeWidth="5" />
        <path d="M32 24 20 12M32 24l12-12" stroke="#2B1A3D" strokeWidth="4.5" />
        <path d="M32 38 22 52M32 38l8 7-3 9" stroke="#2B1A3D" strokeWidth="4.5" />
        <path d="M14 8l-3-3M50 8l3-3M10 18H6M54 18h4" stroke="#FFD43B" strokeWidth="3" />
      </g>
    </svg>
  );
}

export function AnnonceFab() {
  const path = usePathname();
  const raised = RAISED.test(path);

  // Les visiteurs qui cherchent : la page générale des recherches, la barre de message prête.
  return (
    <Link href="/tout/?focus=1" aria-label="Demandez à Zuri : que cherchez-vous ?" className={`cx-zuri fixed right-4 z-40 flex flex-col items-center md:right-6 ${raised ? 'bottom-36 md:bottom-28' : 'bottom-20 md:bottom-6'}`}>
      <span className="rounded-full border-[3px] border-green bg-white p-0.5 shadow-float">
        <Zuri className="h-14 w-14" />
      </span>
      <span className="-mt-2 rounded-full border-2 border-white bg-green px-2 py-0.5 text-[10px] font-bold text-white">Demandez à Zuri</span>
    </Link>
  );
}
