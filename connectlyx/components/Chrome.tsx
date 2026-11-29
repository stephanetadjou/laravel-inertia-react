import Link from 'next/link';
import { PRO_URL } from '@/lib/api';

/* En-tête et pied de page ConnectlyX. « Pour les entreprises » mène au site ClientlyX. */

export function Brand({ light = false }: { light?: boolean }) {
  return (
    <span className={`cx-brand font-display text-xl ${light ? 'text-white' : 'text-ink'}`}>
      <span aria-hidden className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full bg-sun align-middle ring-4 ring-sun/30" />
      Connect<span className="cx-x">ly</span>X
    </span>
  );
}

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-page items-center justify-between gap-4 px-4">
        <Link href="/" aria-label="ConnectlyX, accueil">
          <Brand />
        </Link>
        {/* Téléphone (maquette) : publier, rechercher, messages. */}
        <div className="flex items-center gap-2 md:hidden">
          {[
            { href: '/ajouter/', label: 'Créer ma vitrine', d: 'M12 5v14M5 12h14' },
            { href: '/tout/', label: 'Rechercher', d: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM20 20l-4-4' },
            { href: '/messages/', label: 'Messages', d: 'M4 5h16v11H8l-4 4z' },
          ].map((b) => (
            <Link key={b.href} href={b.href} aria-label={b.label} className="grid h-10 w-10 place-items-center rounded-full bg-soft">
              <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d={b.d} />
              </svg>
            </Link>
          ))}
        </div>
        <nav className="hidden items-center gap-2 text-sm md:flex">
          {[
            ['/bons-plans/', 'Bons plans'],
            ['/tout/?type=offer', 'Services'],
            ['/explorer/', 'Entreprises'],
            ['/explorer/?type=coach', 'Coachs'],
            ['/tout/', 'Voir tout'],
          ].map(([href, label]) => (
            <Link key={href} href={href} className="whitespace-nowrap rounded-lg px-3 py-2 font-medium text-muted hover:text-ink">
              {label}
            </Link>
          ))}
          <a href={`${PRO_URL}/?utm_source=connectlyx`} className="hidden items-center gap-1.5 rounded-lg px-3 py-2 font-medium text-ink hover:text-green-text md:inline-flex">
            Pour les entreprises
            <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M7 17 17 7M8 7h9v9" />
            </svg>
          </a>
          <Link href="/ajouter/" className="cx-btn whitespace-nowrap px-3 py-2 text-sm">
            + Ma vitrine gratuite
          </Link>
          {/* Ordinateur : pas de barre du bas, on garde Messages, Mes RDV et Profil ici. */}
          {[
            { href: '/messages/', label: 'Messages', d: 'M4 5h16v11H8l-4 4z' },
            { href: '/mes-rdv/', label: 'Mes RDV', d: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4' },
            { href: '/profil/', label: 'Profil', d: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0' },
          ].map((b) => (
            <Link key={b.href} href={b.href} aria-label={b.label} title={b.label} className="grid h-10 w-10 place-items-center rounded-full bg-soft hover:bg-line">
              <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d={b.d} />
              </svg>
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="cx-network text-white/80">
      <div className="mx-auto flex max-w-page flex-col gap-6 px-4 py-10 text-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <Brand light />
          <p className="max-w-md">La vitrine en ligne des pros de votre ville : prestations, prix, réservation en ligne et bons plans aux heures creuses.</p>
        </div>
        <div className="space-y-2 sm:text-right">
          <Link href="/ajouter/" className="font-semibold text-sun hover:underline">
            Pas de site web ? Créez votre vitrine gratuitement
          </Link>
          <p className="text-white/60">© {new Date().getFullYear()} Mercure Solutions · ClientlyX</p>
        </div>
      </div>
    </footer>
  );
}
