import Link from 'next/link';
import { AccountMenuLink } from '@/components/AccountMenuLink';
import { PRO_URL } from '@/lib/api';
import { UNIVERSES, UNIVERSE_CATEGORIES, sectorHref } from '@/lib/universes';

/* En-tête et pied de page Belyah. « Vous êtes un pro ? » mène à belyah.com/pro. */

/** Symbole Belyah : B à empattements azur et deux feuilles jaune soleil. */
export function LogoMark({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden>
      <rect width="80" height="80" rx="18" fill="#0F3D3E" />
      <path fillRule="evenodd" fill="#16807A" transform="translate(10 6)" d="M12 14h27a13 13 0 0 1 9 22.4A14.5 14.5 0 0 1 41 64H12v-5h5V19h-5zM26 19v15h12a7.5 7.5 0 0 0 0-15zM26 39v20h14a10 10 0 0 0 0-20z" />
      <path transform="translate(1 5)" d="M23 23c-5-8-2-16 5-19 1 8-1 14-5 19z" fill="#E8C07D" />
      <path transform="translate(1 5)" d="M23 23c-8-3-14 0-16 6 7 2 12 0 16-6z" fill="#E8C07D" fillOpacity="0.75" />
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

/** Menu des univers : une ligne sous le logo ; au survol, un panneau pleine largeur avec les secteurs. */
function UniverseMenu() {
  return (
    <nav aria-label="Univers" className="hidden border-t border-line md:block">
      <ul className="mx-auto flex max-w-wide items-center gap-1 px-4">
        {UNIVERSES.map((u) => (
          <li key={u.key} className="group">
            <Link href={sectorHref(u.key)} className="inline-flex items-center gap-1.5 border-b-2 border-transparent px-3 py-3 text-[15px] font-semibold text-ink/80 transition group-hover:border-green group-hover:text-ink group-focus-within:border-green">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: u.color }} aria-hidden />
              {u.label}
              <span className="font-normal text-muted">· {u.tagline}</span>
            </Link>
            {/* Panneau des secteurs, sur toute la largeur. */}
            <div className="invisible absolute inset-x-0 top-full z-40 border-b border-line bg-white opacity-0 shadow-float transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
              <div className="mx-auto grid max-w-wide gap-8 px-6 py-6 md:grid-cols-[220px_1fr]">
                <div>
                  <p className="font-display text-2xl font-bold" style={{ color: u.color }}>{u.label}</p>
                  <p className="text-sm text-muted">{u.tagline}</p>
                  <Link href={sectorHref(u.key)} className="mt-3 inline-block text-sm font-semibold text-green-text hover:underline">Tous les pros {u.label} →</Link>
                </div>
                <ul className="grid grid-cols-2 gap-x-6 gap-y-1 sm:grid-cols-3">
                  {u.sectors.map((s) => (
                    <li key={s.label}>
                      <Link href={sectorHref(u.key, s.q)} className="block rounded-lg px-2 py-1.5 text-[15px] text-ink/85 hover:bg-soft hover:text-ink">{s.label}</Link>
                    </li>
                  ))}
                </ul>
                {(UNIVERSE_CATEGORIES[u.key] ?? []).length > 0 && (
                  <div className="md:col-start-2">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">Catégories</p>
                    <div className="flex flex-wrap gap-2">
                      {UNIVERSE_CATEGORIES[u.key].map(([k, v, l]) => (
                        <Link key={v} href={`/explorer/?activite=${u.key}&${k}=${v}`} className="rounded-full border border-line px-3 py-1 text-sm text-ink/85 hover:border-green hover:text-ink">{l}</Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </li>
        ))}
        {([['/bons-plans/', '🔥 Bons plans', 'Les offres aux heures creuses, par univers.'], ['/conseils/', '💡 Conseils & Astuces', 'Les conseils des pros, par univers.']] as const).map(([href, label, hint]) => (
          <li key={href} className="group">
            <Link href={href} className="inline-block border-b-2 border-transparent px-3 py-3 text-[15px] font-semibold text-ink/80 group-hover:border-green group-hover:text-ink">{label}</Link>
            <div className="invisible absolute inset-x-0 top-full z-40 border-b border-line bg-white opacity-0 shadow-float transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
              <div className="mx-auto grid max-w-wide gap-8 px-6 py-6 md:grid-cols-[220px_1fr]">
                <div>
                  <p className="font-display text-2xl font-bold">{label}</p>
                  <p className="text-sm text-muted">{hint}</p>
                  <Link href={href} className="mt-3 inline-block text-sm font-semibold text-green-text hover:underline">Tout voir →</Link>
                </div>
                <ul className="grid grid-cols-2 gap-x-6 gap-y-1 sm:grid-cols-4">
                  {UNIVERSES.map((u) => (
                    <li key={u.key}>
                      <Link href={`${href}?univers=${u.key}`} className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-[15px] text-ink/85 hover:bg-soft hover:text-ink">
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: u.color }} aria-hidden />{u.label} <span className="text-muted">· {u.tagline}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
      <div className="relative">
        <div className="mx-auto flex h-[72px] max-w-wide items-center justify-between gap-4 px-4">
          <Link href="/" aria-label="Belyah, accueil">
            <Brand />
          </Link>
          {/* Téléphone : rechercher, messages, espace. */}
          <div className="flex items-center gap-2 md:hidden">
            {[
              { href: '/explorer/', label: 'Rechercher', d: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM20 20l-4-4' },
              { href: '/messages/', label: 'Messages', d: 'M4 5h16v11H8l-4 4z' },
              { href: '/profil/', label: 'Mon espace', d: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0' },
            ].map((b) => (
              <Link key={b.href} href={b.href} aria-label={b.label} className="grid h-10 w-10 place-items-center rounded-full bg-soft">
                <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d={b.d} />
                </svg>
              </Link>
            ))}
          </div>
          <nav className="hidden items-center gap-2 text-sm md:flex">
            <a href={`${PRO_URL}/`} className="whitespace-nowrap rounded-full px-4 py-2 font-semibold text-ink hover:bg-soft">
              Vous êtes un pro ?
            </a>
            <Link href="/ajouter/" className="cx-btn whitespace-nowrap !rounded-full px-4 py-2 text-sm">
              + Ma vitrine gratuite
            </Link>
            {/* Menu : mon espace (messages, rendez-vous, profil) et connexion. */}
            <details className="group relative">
              <summary aria-label="Mon espace" title="Mon espace" className="inline-flex h-10 cursor-pointer list-none items-center gap-2 rounded-full border border-line pl-3 pr-1 text-ink hover:shadow-card [&::-webkit-details-marker]:hidden">
                <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
                <span className="grid h-8 w-8 place-items-center rounded-full bg-navy text-white" aria-hidden>
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0" /></svg>
                </span>
              </summary>
              <div className="absolute right-0 top-12 z-50 w-60 rounded-2xl border border-line bg-white p-2 shadow-float">
                {[
                  ['/mes-rdv/', 'Mes rendez-vous'],
                  ['/messages/', 'Messages'],
                  ['/profil/?compte=1', 'Mon profil et favoris'],
                ].map(([href, label]) => (
                  <Link key={href} href={href} className="block rounded-xl px-3 py-2 text-[15px] font-medium text-ink/85 hover:bg-soft">{label}</Link>
                ))}
                <AccountMenuLink />
              </div>
            </details>
          </nav>
        </div>
        <UniverseMenu />
      </div>
      {/* Téléphone : les univers en pastilles défilantes. */}
      <ul className="flex gap-2 overflow-x-auto border-t border-line px-4 py-2 [scrollbar-width:none] md:hidden">
        {UNIVERSES.map((u) => (
          <li key={u.key} className="shrink-0">
            <Link href={sectorHref(u.key)} className="inline-flex items-center gap-1.5 rounded-full bg-soft px-3 py-1.5 text-sm font-semibold text-ink">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: u.color }} aria-hidden />{u.label}
            </Link>
          </li>
        ))}
        <li className="shrink-0"><Link href="/bons-plans/" className="inline-flex rounded-full bg-soft px-3 py-1.5 text-sm font-semibold text-ink">🔥 Bons plans</Link></li>
        <li className="shrink-0"><Link href="/conseils/" className="inline-flex rounded-full bg-soft px-3 py-1.5 text-sm font-semibold text-ink">💡 Conseils</Link></li>
      </ul>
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
          <p className="text-white/60">© {new Date().getFullYear()} Belyah, une solution de Mercure Solutions</p>
        </div>
      </div>
    </footer>
  );
}
