import Link from 'next/link';
import { AccountMenuLink } from '@/components/AccountMenuLink';
import { PRO_URL } from '@/lib/api';

/* En-tête et pied de page Belyah. « Pour les entreprises » mène au site ClientlyX. */

/** Symbole Belyah : B à empattements azur et deux feuilles jaune soleil. */
export function LogoMark({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden>
      <rect width="80" height="80" rx="18" fill="#0D2B4E" />
      <path fillRule="evenodd" fill="#1E88E5" transform="translate(10 6)" d="M12 14h27a13 13 0 0 1 9 22.4A14.5 14.5 0 0 1 41 64H12v-5h5V19h-5zM26 19v15h12a7.5 7.5 0 0 0 0-15zM26 39v20h14a10 10 0 0 0 0-20z" />
      <path transform="translate(1 5)" d="M23 23c-5-8-2-16 5-19 1 8-1 14-5 19z" fill="#FFC93C" />
      <path transform="translate(1 5)" d="M23 23c-8-3-14 0-16 6 7 2 12 0 16-6z" fill="#FFC93C" fillOpacity="0.75" />
    </svg>
  );
}

export function Brand({ light = false }: { light?: boolean }) {
  return (
    <span className={`cx-brand inline-flex items-center font-display text-[2.4rem] leading-none md:text-[2.7rem] ${light ? 'text-white' : 'text-ink'}`}>
      {/* Le symbole tient lieu de « B » : on lit « Belyah ». */}
      <LogoMark className="mr-0.5 inline-block h-10 w-10 md:h-11 md:w-11" />
      <span className="sr-only">Belyah</span>
      <span aria-hidden="true">el<span className="cx-x">y</span>ah</span>
    </span>
  );
}

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-[72px] max-w-wide items-center justify-between gap-4 px-4">
        <Link href="/" aria-label="Belyah, accueil">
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
            ['/tout/?type=deal', 'Bons plans'],
            ['/tout/?type=business', 'Entreprises'],
            ['/tout/?type=coach', 'Coachs'],
          ].map(([href, label]) => (
            <Link key={href} href={href} className="whitespace-nowrap rounded-lg px-3 py-2 font-medium text-muted hover:text-ink">
              {label}
            </Link>
          ))}
          <a href={`${PRO_URL}/?utm_source=connectlyx`} className="hidden items-center gap-1.5 whitespace-nowrap rounded-full border border-line px-4 py-2 font-semibold text-ink hover:border-navy/40 md:inline-flex">
            Pour les entreprises
          </a>
          <Link href="/ajouter/" className="cx-btn whitespace-nowrap !rounded-full px-4 py-2 text-sm">
            + Ma vitrine gratuite en 5 min
          </Link>
          {/* Menu : mon espace (messages, rendez-vous, profil) et connexion. */}
          <details className="group relative">
            <summary aria-label="Mon espace" title="Mon espace" className="inline-flex h-10 cursor-pointer list-none items-center gap-2 rounded-full border border-line pl-3 pr-1 text-ink hover:shadow-card [&::-webkit-details-marker]:hidden">
              <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
              <span className="grid h-8 w-8 place-items-center rounded-full bg-navy text-white" aria-hidden>
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0" /></svg>
              </span>
            </summary>
            <div className="absolute right-0 top-12 w-60 rounded-2xl border border-line bg-white p-2 shadow-float">
              {[
                ['/mes-rdv/', 'Mes rendez-vous'],
                ['/messages/', 'Messages'],
                ['/profil/', 'Mon profil et favoris'],
                ['/tout/', 'Tout rechercher'],
              ].map(([href, label]) => (
                <Link key={href} href={href} className="block rounded-xl px-3 py-2 text-[15px] font-medium text-ink/85 hover:bg-soft">{label}</Link>
              ))}
              <a href={`${PRO_URL}/aide/`} className="block rounded-xl px-3 py-2 text-[15px] font-medium text-ink/85 hover:bg-soft">Aide</a>
              <AccountMenuLink />
            </div>
          </details>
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
          <p className="max-w-md"><b className="block text-white">La beauté qui donne le sourire.</b>La vitrine des pros de votre ville pour se sentir bien et en forme : prestations, prix, réservation en ligne et bons plans aux heures creuses.</p>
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
