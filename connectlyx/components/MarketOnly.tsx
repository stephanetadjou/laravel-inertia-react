'use client';

import { usePathname } from 'next/navigation';

/** Affiche son contenu partout sauf sur le site pro (/pro), qui a son propre en-tête et pied. */
export function MarketOnly({ children }: { children: React.ReactNode }) {
  const path = usePathname() ?? '';
  return path === '/pro' || path.startsWith('/pro/') ? null : <>{children}</>;
}
