'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { type Business, PRO_URL, sectorCover } from '@/lib/api';

/*
 * Espace pub de l'accueil : grand carrousel qui défile tout seul (pause au
 * toucher ou au survol). Les entreprises « À la une » (offre payante) puis,
 * toujours présente, l'annonce de Mercure Solutions pour ClientlyX.
 */

export function Featured({ businesses, avatar }: { businesses: Business[]; avatar: (b: Business) => React.ReactNode }) {
  const slides = businesses.length + 1; // + l'annonce ClientlyX
  const [i, setI] = useState(0);
  const paused = useRef(false);

  useEffect(() => {
    if (i >= slides) setI(0);
    const t = setInterval(() => {
      if (!paused.current) setI((n) => (n + 1) % slides);
    }, 5000);
    return () => clearInterval(t);
  }, [slides, i]);

  // Glisser du doigt : gauche / droite.
  const startX = useRef<number | null>(null);

  return (
    <section className="mx-auto max-w-page px-4 pt-3 sm:pt-6" aria-roledescription="carrousel" aria-label="À la une">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="font-display text-lg font-bold sm:text-2xl">⭐ À la une</h2>
        <span className="text-[11px] uppercase tracking-wide text-muted">Annonces sponsorisées</span>
      </div>
      <div
        className="relative overflow-hidden rounded-2xl shadow-card sm:rounded-3xl"
        onMouseEnter={() => (paused.current = true)}
        onMouseLeave={() => (paused.current = false)}
        onTouchStart={(e) => {
          paused.current = true;
          startX.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          const dx = e.changedTouches[0].clientX - (startX.current ?? 0);
          if (Math.abs(dx) > 40) setI((n) => (n + (dx < 0 ? 1 : -1) + slides) % slides);
          paused.current = false;
        }}
      >
        <div className="flex transition-transform duration-700 ease-out" style={{ transform: `translateX(-${i * 100}%)` }}>
          {businesses.map((b) => (
            <Link key={b.slug} href={`/entreprise/?s=${encodeURIComponent(b.slug)}`} className="relative isolate flex h-48 w-full shrink-0 flex-col justify-end p-5 text-white sm:h-72 sm:p-8">
              <img src={sectorCover(b.sector)} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />
              <span className="absolute inset-0 -z-10 bg-gradient-to-t from-navy via-navy/60 to-navy/10 sm:bg-gradient-to-r" />
              <span className="absolute right-3 top-3 rounded-full bg-sun px-2.5 py-0.5 text-[11px] font-bold text-navy">Sponsorisé</span>
              <span className="flex items-center gap-3">
                {avatar(b)}
                <span className="min-w-0">
                  <b className="block truncate font-display text-xl sm:text-3xl">{b.name}</b>
                  <span className="block truncate text-xs text-white/80 sm:text-sm">
                    {b.sector_label} · {b.cities[0] ?? b.country_label}
                  </span>
                </span>
              </span>
              {b.slogan && <span className="mt-2 line-clamp-2 max-w-xl text-sm text-white/90 sm:text-lg">{b.slogan}</span>}
              <span className="mt-3 inline-flex w-fit rounded-full bg-white px-4 py-2 text-sm font-semibold text-ink">{b.bookable ? 'Réserver' : 'Découvrir'} →</span>
            </Link>
          ))}

          {/* Annonce permanente : Mercure Solutions présente ClientlyX aux professionnels. */}
          <a href={`${PRO_URL}/?utm_source=connectlyx&utm_campaign=annonce-accueil`} className="cx-network relative flex h-48 w-full shrink-0 items-center gap-6 p-5 text-white sm:h-72 sm:p-10">
            <span className="min-w-0">
              <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-sun">Mercure Solutions · Pour les entreprises</span>
              <b className="mt-2 block font-display text-xl leading-tight sm:text-4xl">
                Client<span className="text-green">ly</span>X : vos clients, vos rendez-vous et WhatsApp au même endroit
              </b>
              <span className="mt-2 hidden max-w-xl text-white/80 sm:block">Agenda en ligne, rappels la veille, fiches clients, relances et campagnes. Votre vitrine ConnectlyX est incluse.</span>
              <span className="mt-3 inline-flex rounded-full bg-green px-4 py-2 text-sm font-semibold text-white sm:mt-5">Essayer gratuitement →</span>
            </span>
            <span aria-hidden className="ml-auto hidden h-40 w-40 shrink-0 place-items-center rounded-3xl bg-white/10 font-display text-6xl font-bold text-sun ring-1 ring-white/20 md:grid">
              X
            </span>
          </a>
        </div>

        {slides > 1 && (
          <>
            <button type="button" aria-label="Annonce précédente" onClick={() => setI((n) => (n - 1 + slides) % slides)} className="absolute left-2 top-1/2 hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/80 text-xl text-ink hover:bg-white sm:grid">
              ‹
            </button>
            <button type="button" aria-label="Annonce suivante" onClick={() => setI((n) => (n + 1) % slides)} className="absolute right-2 top-1/2 hidden h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/80 text-xl text-ink hover:bg-white sm:grid">
              ›
            </button>
            <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1.5">
              {Array.from({ length: slides }, (_, n) => (
                <button key={n} type="button" aria-label={`Annonce ${n + 1}`} onClick={() => setI(n)} className={`h-1.5 rounded-full transition-all ${n === i ? 'w-6 bg-sun' : 'w-1.5 bg-white/60'}`} />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
