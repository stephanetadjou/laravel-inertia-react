'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

/* Barre du bas du téléphone (maquette) : Accueil · Explorer · Messages · Mes RDV · Profil. */

const TABS = [
  { href: '/', label: 'Accueil', icon: 'M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z' },
  { href: '/explorer/', label: 'Explorer', icon: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM20 20l-4-4' },
  { href: '/messages/', label: 'Messages', icon: 'M4 5h16v11H8l-4 4z' },
  { href: '/mes-rdv/', label: 'Mes RDV', icon: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4' },
  { href: '/profil/', label: 'Profil', icon: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0' },
];

export function BottomNav() {
  const path = usePathname();
  const active = (href: string) =>
    href === '/' ? path === '/' : href === '/explorer/' ? /^\/(explorer|tout|entreprise|bons-plans|evenements)/.test(path) : path.startsWith(href.replace(/\/$/, ''));
  return (
    <nav aria-label="Navigation" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      {TABS.map((t) => {
        const on = active(t.href);
        return (
          <Link key={t.href} href={t.href} aria-current={on ? 'page' : undefined} className={`flex flex-col items-center gap-0.5 py-2 text-[10.5px] font-semibold ${on ? 'text-green' : 'text-muted'}`}>
            <svg aria-hidden viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" strokeLinecap="round">
              <path d={t.icon} />
            </svg>
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
