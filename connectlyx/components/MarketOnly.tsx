'use client';

import { usePathname } from 'next/navigation';

/** Affiche son contenu partout sauf sur le site pro (/pro) et les mini-sites (/v). */
export function MarketOnly({ children }: { children: React.ReactNode }) {
  const path = usePathname() ?? '';
  // Mini-site d'un pro (/v/) : sa vitrine seule, sans le menu Belyah.
  return path === '/pro' || path.startsWith('/pro/') || path === '/v' || path.startsWith('/v/') ? null : <>{children}</>;
}
