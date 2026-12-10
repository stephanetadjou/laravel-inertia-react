'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { clearMini, getMini, inMiniPath, type MiniVisit, miniHome } from '@/lib/miniSite';

/**
 * Affiche son contenu (menu, pied, Zuri de Belyah) partout sauf :
 * - sur le site pro (/pro), qui a son propre en-tête et pied ;
 * - sur les mini-sites (/v) et, pour un client venu d'un mini-site, sur ses
 *   pages de réservation, de discussion et de conseils : il ne voit que le
 *   site du pro, avec une barre de retour (slot « header ») et « Voir plus sur Belyah ».
 */
export function MarketOnly({ children, slot }: { children: React.ReactNode; slot?: 'header' }) {
  const path = usePathname() ?? '';
  const [mini, setMiniState] = useState<MiniVisit | null>(null);
  useEffect(() => {
    const v = getMini();
    if (v && !inMiniPath(path)) {
      clearMini(); // le client est parti ailleurs sur Belyah
      setMiniState(null);
    } else setMiniState(v);
  }, [path]);

  if (path === '/pro' || path.startsWith('/pro/')) return null;
  if (path === '/v' || path.startsWith('/v/')) return null;
  if (mini && inMiniPath(path)) return slot === 'header' ? <MiniBar v={mini} /> : null;

  return <>{children}</>;
}

function MiniBar({ v }: { v: MiniVisit }) {
  return (
    <div className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-wide items-center justify-between gap-3 px-4 py-3">
        <Link href={miniHome(v.slug)} className="min-w-0 truncate font-display text-lg font-bold">← {v.name}</Link>
        <Link href="/" onClick={clearMini} className="shrink-0 rounded-full px-4 py-2 text-sm font-semibold text-green-text ring-1 ring-line hover:bg-green-soft">Voir plus sur Belyah</Link>
      </div>
    </div>
  );
}
