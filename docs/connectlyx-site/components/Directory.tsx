'use client';

import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { type Business, type Facets, type Filters, formatPrice, isMock, listBusinesses, sectorCover } from '@/lib/api';

/*
 * Annuaire : recherche rapide + filtres pays / ville / secteur, gardés dans
 * l'adresse (?q=&country=&city=&sector=) pour pouvoir partager une recherche.
 */

const KEYS = ['q', 'country', 'city', 'sector'] as const;

export function Directory() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const filters: Filters = Object.fromEntries(KEYS.map((k) => [k, params.get(k) ?? ''])) as Filters;
  const [q, setQ] = useState(filters.q ?? '');
  const [result, setResult] = useState<{ businesses: Business[]; filters: Facets } | null>(null);
  const [error, setError] = useState(false);
  const [page, setPage] = useState(1);
  const [showAll, setShowAll] = useState(false);
  const pages = result ? Math.ceil(result.businesses.length / PER_PAGE) : 0;
  const goTo = (n: number) => {
    setPage(n);
    document.getElementById('annuaire')?.scrollIntoView({ behavior: 'smooth' });
  };
  const key = params.toString();

  useEffect(() => {
    let alive = true;
    setError(false);
    setPage(1); // nouvelle recherche : retour à la première page
    listBusinesses(filters)
      .then((r) => alive && setResult(r))
      .catch(() => alive && setError(true));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  // Recherche rapide : mise à jour de l'adresse après une courte pause de frappe.
  useEffect(() => {
    if (q === (filters.q ?? '')) return;
    const t = setTimeout(() => set({ q }), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  function set(change: Filters) {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(change)) v ? next.set(k, v) : next.delete(k);
    if ('country' in change) next.delete('city'); // une ville appartient à un pays
    router.replace(`${pathname}${next.size ? `?${next}` : ''}#annuaire`, { scroll: false });
  }

  function pickPlace(v: string) {
    const next = new URLSearchParams(params.toString());
    next.delete('country');
    next.delete('city');
    if (v.startsWith('c:')) next.set('country', v.slice(2));
    if (v.startsWith('v:')) next.set('city', v.slice(2));
    router.replace(`${pathname}${next.size ? `?${next}` : ''}#annuaire`, { scroll: false });
  }

  const active = KEYS.some((k) => filters[k]);

  const place = filters.city ? `v:${filters.city}` : filters.country ? `c:${filters.country}` : '';

  return (
    <>
    <section className="cx-network text-white">
      <div className="mx-auto max-w-page px-4 pb-16 pt-14 sm:pt-20">
        <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm text-sun">
          <span className="h-1.5 w-1.5 rounded-full bg-sun" /> L’annuaire des entreprises ClientlyX
        </p>
        <h1 className="max-w-3xl font-display text-4xl font-bold leading-tight sm:text-5xl">
          Trouvez la bonne adresse, <em className="font-display not-italic text-sun sm:italic">écrivez-lui</em> en un clic.
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-white/80">
          Salons, salles de sport, agences, location de véhicules… Comparez les prestations et les prix, puis réservez en ligne. La réponse arrive sur WhatsApp.
        </p>
        <form
          role="search"
          className="mt-8 grid gap-2 rounded-2xl bg-white p-2 text-ink shadow-float sm:grid-cols-[1.6fr_1fr_1fr_auto] sm:rounded-full"
          onSubmit={(e) => {
            e.preventDefault();
            set({ q });
          }}
        >
          <label className="flex items-center gap-2 rounded-full px-4">
            <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-muted" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <span className="sr-only">Rechercher</span>
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Prestation, entreprise… (tresses, coaching)" className="w-full bg-transparent py-3 outline-none" />
          </label>
          <label className="flex items-center rounded-full px-4 sm:border-l sm:border-line">
            <span className="sr-only">Pays ou ville</span>
            <select value={place} onChange={(e) => pickPlace(e.target.value)} className="w-full bg-transparent py-3 outline-none">
              <option value="">Tous les pays et villes</option>
              {result && result.filters.countries.length > 0 && (
                <optgroup label="Pays">
                  {result.filters.countries.map((f) => <option key={f.value} value={`c:${f.value}`}>{f.label} ({f.count})</option>)}
                </optgroup>
              )}
              {result && result.filters.cities.length > 0 && (
                <optgroup label="Villes">
                  {result.filters.cities.map((f) => <option key={f.value} value={`v:${f.value}`}>{f.label} ({f.count})</option>)}
                </optgroup>
              )}
            </select>
          </label>
          <label className="flex items-center rounded-full px-4 sm:border-l sm:border-line">
            <span className="sr-only">Activité</span>
            <select value={filters.sector} onChange={(e) => set({ sector: e.target.value })} className="w-full bg-transparent py-3 outline-none">
              <option value="">Toutes les activités</option>
              {result?.filters.sectors.map((f) => <option key={f.value} value={f.value}>{f.label} ({f.count})</option>)}
            </select>
          </label>
          <button type="submit" className="cx-btn rounded-full px-6 py-3">Rechercher</button>
        </form>
        {result && result.filters.sectors.length > 1 && (
          <div className="mt-5 flex flex-wrap gap-2">
            {result.filters.sectors.map((f) => (
              <button key={f.value} type="button" aria-pressed={filters.sector === f.value} onClick={() => set({ sector: filters.sector === f.value ? '' : f.value })}
                className={`rounded-full border px-3 py-1.5 text-sm transition ${filters.sector === f.value ? 'border-sun bg-sun text-navy' : 'border-white/25 text-white/90 hover:border-sun'}`}>
                {f.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </section>

    <section id="annuaire" className="mx-auto max-w-page scroll-mt-20 px-4 pb-20 pt-10">
      <div className="mt-8 flex items-baseline justify-between gap-4">
        <h2 className="font-display text-2xl font-bold">
          {result ? `${result.businesses.length} entreprise${result.businesses.length > 1 ? 's' : ''}` : 'Entreprises'}
        </h2>
        {active && (
          <button
            type="button"
            className="text-sm font-medium text-green-text hover:underline"
            onClick={() => {
              setQ('');
              router.replace(`${pathname}#annuaire`, { scroll: false });
            }}
          >
            Effacer les filtres
          </button>
        )}
      </div>
      {isMock && <p className="mt-1 text-sm text-muted">Aperçu avec des entreprises d’exemple : l’annuaire réel s’affiche une fois le site relié à ClientlyX.</p>}

      {error && <p className="mt-6 rounded-xl bg-warn-soft p-4 text-warn">L’annuaire est momentanément indisponible. Réessayez dans un instant.</p>}

      {!result && !error && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-48 animate-pulse rounded-2xl bg-soft" />
          ))}
        </div>
      )}

      {result && result.businesses.length === 0 && (
        <div className="mt-6 rounded-2xl border border-dashed border-line p-10 text-center text-muted">
          Aucune entreprise ne correspond à cette recherche pour l’instant. Essayez un autre mot ou retirez un filtre.
        </div>
      )}

      {result && result.businesses.length > 0 && (
        <>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(showAll ? result.businesses : result.businesses.slice((page - 1) * PER_PAGE, page * PER_PAGE)).map((b) => (
              <li key={b.slug}>
                <BusinessCard b={b} />
              </li>
            ))}
          </ul>
          {pages > 1 && (
            <div className="mt-8 flex flex-col items-center gap-4">
              {!showAll && (
                <nav aria-label="Pages" className="flex flex-wrap items-center justify-center gap-1">
                  <PageButton label="‹" aria="Page précédente" disabled={page === 1} onClick={() => goTo(page - 1)} />
                  {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                    <PageButton key={n} label={String(n)} aria={`Page ${n}`} current={n === page} onClick={() => goTo(n)} />
                  ))}
                  <PageButton label="›" aria="Page suivante" disabled={page === pages} onClick={() => goTo(page + 1)} />
                </nav>
              )}
              <button
                type="button"
                className="cx-btn-ghost"
                onClick={() => {
                  setShowAll(!showAll);
                  setPage(1);
                }}
              >
                {showAll ? 'Afficher par pages' : `Voir tout (${result.businesses.length} entreprises)`}
              </button>
            </div>
          )}
        </>
      )}
    </section>
    </>
  );
}

const PER_PAGE = 12;

function PageButton({ label, aria, current = false, disabled = false, onClick }: { label: string; aria: string; current?: boolean; disabled?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={aria}
      aria-current={current ? 'page' : undefined}
      disabled={disabled}
      onClick={onClick}
      className={`grid h-10 min-w-10 place-items-center rounded-xl border px-3 text-sm font-semibold transition disabled:opacity-40 ${current ? 'border-navy bg-navy text-white' : 'border-line bg-white text-ink hover:border-green'}`}
    >
      {label}
    </button>
  );
}

export function Avatar({ name, url, size = 'h-12 w-12 text-lg' }: { name: string; url?: string | null; size?: string }) {
  if (url) return <img src={url} alt="" className={`${size} shrink-0 rounded-xl bg-white object-cover ring-2 ring-white`} />;
  const letters = name.replace(/\(.*?\)/g, '').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  return (
    <span aria-hidden className={`${size} grid shrink-0 place-items-center rounded-xl bg-navy font-display font-bold text-sun ring-2 ring-white`}>
      {letters}
    </span>
  );
}

function BusinessCard({ b }: { b: Business }) {
  const from = formatPrice(b.price_from);
  return (
    <Link
      href={`/entreprise/?s=${encodeURIComponent(b.slug)}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-card transition hover:-translate-y-0.5 hover:border-green"
    >
      <div className="relative h-28 overflow-hidden bg-navy">
        <img src={sectorCover(b.sector)} alt="" loading="lazy" className="h-full w-full object-cover opacity-70 transition duration-500 group-hover:scale-105" />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-ink">{b.sector_label}</span>
      </div>
      <div className="flex flex-1 flex-col p-5 pt-0">
        <div className="relative z-10 -mt-7 flex items-end gap-3">
          <Avatar name={b.name} url={b.logo_url} size="h-14 w-14 text-lg" />
          <p className="truncate pb-1 text-sm text-muted">{[...b.cities, b.country_label].filter(Boolean).join(', ')}</p>
        </div>
        <h3 className="mt-3 font-display text-lg font-bold group-hover:text-green-text">{b.name}</h3>
        {(b.slogan || b.description) && <p className="mt-1 line-clamp-2 text-sm text-ink/75">{b.slogan || b.description}</p>}
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-4 text-xs">
          {b.bookable && <span className="rounded-full bg-green-soft px-2.5 py-1 font-semibold text-green-text">Réservation en ligne</span>}
          {b.services_count > 0 && <span className="rounded-full bg-blue-soft px-2.5 py-1 text-blue-text">{b.services_count} prestation{b.services_count > 1 ? 's' : ''}</span>}
          {from && b.price_from! > 0 && <span className="text-muted">dès {from}</span>}
        </div>
      </div>
    </Link>
  );
}
