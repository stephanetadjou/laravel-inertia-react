'use client';

import Link from 'next/link';
import { type Business, PRO_URL, sectorCover } from '@/lib/api';

/*
 * Espace pub, tout en haut de l'accueil : bandeau qui défile en continu de
 * droite à gauche, les annonces l'une derrière l'autre (pause au survol ou au
 * toucher). Les entreprises « À la une » (offre payante) et, toujours
 * présente, l'annonce de Mercure Solutions pour ClientlyX.
 */

export function Featured({ businesses, avatar }: { businesses: Business[]; avatar: (b: Business) => React.ReactNode }) {
  const cards = [
    ...businesses.map((b) => (
      <Link
        key={b.slug}
        href={`/entreprise/?s=${encodeURIComponent(b.slug)}`}
        className="relative isolate flex h-24 w-60 shrink-0 flex-col justify-end overflow-hidden rounded-xl p-2.5 text-white shadow-card sm:h-28 sm:w-72"
      >
        <img src={sectorCover(b.sector)} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <span className="absolute inset-0 -z-10 bg-gradient-to-t from-navy via-navy/60 to-navy/10" />
        <span className="absolute right-2 top-2 rounded-full bg-sun px-2 py-0.5 text-[10px] font-bold text-navy">Sponsorisé</span>
        <span className="flex items-center gap-2">
          {avatar(b)}
          <span className="min-w-0">
            <b className="block truncate font-display text-base">{b.name}</b>
            <span className="block truncate text-[11px] text-white/80">
              {b.sector_label} · {b.cities[0] ?? b.country_label}
            </span>
          </span>
        </span>
        {b.slogan && <span className="mt-1 line-clamp-1 text-xs text-white/90">{b.slogan}</span>}
      </Link>
    )),
    // Annonce permanente : Mercure Solutions présente ClientlyX aux professionnels.
    <a
      key="clientlyx"
      href={`${PRO_URL}/?utm_source=connectlyx&utm_campaign=bandeau-accueil`}
      className="cx-network flex h-24 w-72 shrink-0 flex-col justify-center rounded-xl p-2.5 text-white shadow-card sm:h-28 sm:w-96"
    >
      <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-sun">Mercure Solutions · Pour les entreprises</span>
      <b className="mt-1 font-display text-base leading-tight sm:text-lg">
        Client<span className="text-green">ly</span>X : clients, rendez-vous et WhatsApp au même endroit
      </b>
      <span className="mt-1.5 text-xs font-semibold text-green">Essayer gratuitement →</span>
    </a>,
  ];

  // Peu d'annonces : on répète la série pour couvrir les grands écrans (≈ 1 800 px).
  const repeat = Math.max(1, Math.ceil(1800 / (cards.length * 300)));
  const base = Array.from({ length: repeat }, (_, r) => cards.map((c) => ({ c, key: `${r}-${c.key}` }))).flat();
  // Durée proportionnelle au nombre de cartes : vitesse de défilement constante.
  const duration = base.length * 6;

  return (
    <section className="my-3 border-y border-line bg-soft py-2 sm:my-5 sm:py-3" aria-label="À la une, annonces sponsorisées">
      <div className="mx-auto mb-1.5 flex max-w-page items-center justify-between px-4">
        <span className="text-xs font-bold sm:text-sm">⭐ À la une</span>
        <span className="text-[10px] uppercase tracking-wide text-muted">Sponsorisé</span>
      </div>
      <div className="cx-marquee overflow-hidden">
        <div className="cx-marquee-track flex w-max gap-3" style={{ animationDuration: `${duration}s` }}>
          {/* Deux copies de la série : la boucle reprend sans saut. */}
          {[...base, ...base].map(({ c, key }, n) => (
            <div key={`${n}-${key}`} aria-hidden={n >= cards.length ? true : undefined} className="contents">
              {c}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
