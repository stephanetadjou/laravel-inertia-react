'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

/* Barre d'onglets du téléphone : Bons plans, Trouver une entreprise, Mes favoris, Mes RDV. */

const TABS = [
  { href: '/bons-plans/', label: 'Bons plans', icon: 'M12 2c1 3 4 4.5 4 8a4 4 0 1 1-8 0c0-1.5.6-2.6 1.5-3.5C9.8 8.6 11 9 11 10c0-3 1-5 1-8Z' },
  { href: '/', label: 'Trouver une entreprise', icon: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM20 20l-4-4' },
  { href: '/favoris/', label: 'Mes favoris', icon: 'M12 21s-7-4.4-9.3-9C1.2 8.8 3 5 6.6 5c2 0 3.4 1.1 4.4 2.6C12 6.1 13.4 5 15.4 5 19 5 20.8 8.8 19.3 12 17 16.6 12 21 12 21Z' },
  { href: '/mes-rdv/', label: 'Mes RDV', icon: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4' },
];

export function BottomNav() {
  const path = usePathname();
  const active = (href: string) => (href === '/' ? path === '/' || path.startsWith('/entreprise') : path.startsWith(href.replace(/\/$/, '')));
  return (
    <nav aria-label="Navigation" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden">
      {TABS.map((t) => (
        <Link key={t.href} href={t.href} className={`flex flex-col items-center gap-0.5 px-1 py-2 text-center text-[10.5px] font-semibold leading-tight ${active(t.href) ? 'text-green-text' : 'text-muted'}`}>
          <svg aria-hidden viewBox="0 0 24 24" className="h-6 w-6" fill={active(t.href) ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
            <path d={t.icon} />
          </svg>
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
