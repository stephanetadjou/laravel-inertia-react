'use client';

import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { HomeDeals } from '@/components/Deals';
import { HomeEvents } from '@/components/Events';
import { Featured } from '@/components/Featured';
import { type Business, type Facets, type Filters, formatPrice, isMock, listBusinesses, sectorCover, track } from '@/lib/api';

/*
 * Annuaire, pensé d'abord pour le téléphone : recherche toujours visible
 * (collée en haut en défilant), activités en rangée qui défile au doigt,
 * filtres dans un panneau qui monte du bas, filtres actifs retirables d'un
 * geste. Tout est gardé dans l'adresse (?q=&country=&city=&sector=&rdv=1&tri=)
 * pour partager une recherche.
 */

const KEYS = ['q', 'country', 'city', 'sector', 'rdv', 'tri'] as const;
type F = Filters & { rdv?: string; tri?: string };

const SECTOR_ICONS: Record<string, string> = {
  beaute: '💇', sante: '🩺', optique: '👓', sport: '🏋️', formation: '🎓', location: '🚗', vehicules: '🚗',
  technique: '🔧', pro: '💼', immobilier: '🏠', commerce: '🛍️', autre: '✨',
};

const PER_PAGE = 12;
const POPULAR = ['Coiffure', 'Tresses', 'Salle de sport', 'Voiture avec chauffeur', 'Garage', 'Photographe', 'Massage', 'Auto-école'];

export function Directory() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const filters: F = Object.fromEntries(KEYS.map((k) => [k, params.get(k) ?? ''])) as F;
  const [q, setQ] = useState(filters.q ?? '');
  const [result, setResult] = useState<{ businesses: Business[]; filters: Facets; visits_today?: number } | null>(null);
  useEffect(() => track('visit'), []);
  const [error, setError] = useState(false);
  const [page, setPage] = useState(1);
  const [showAll, setShowAll] = useState(false);
  const [sheet, setSheet] = useState(false);
  const key = params.toString();

  useEffect(() => {
    let alive = true;
    setError(false);
    setPage(1); // nouvelle recherche : retour à la première page
    listBusinesses({ q: filters.q, country: filters.country, city: filters.city, sector: filters.sector })
      // « Autres activités » toujours en dernier.
      .then((r) => alive && setResult({ ...r, filters: { ...r.filters, sectors: [...r.filters.sectors].sort((x, y) => Number(x.value === 'autre') - Number(y.value === 'autre')) } }))
      .catch(() => alive && setError(true));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.q, filters.country, filters.city, filters.sector]);

  // Recherche rapide : mise à jour de l'adresse après une courte pause de frappe.
  useEffect(() => {
    if (q === (filters.q ?? '')) return;
    const t = setTimeout(() => set({ q }), 300);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  function set(change: F) {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(change)) v ? next.set(k, v) : next.delete(k);
    if ('country' in change && !('city' in change)) next.delete('city'); // une ville appartient à un pays
    router.replace(`${pathname}${next.size ? `?${next}` : ''}#annuaire`, { scroll: false });
  }

  // Filtres faits dans le navigateur : réservable en ligne, tri.
  let list = result?.businesses ?? [];
  if (filters.rdv) list = list.filter((b) => b.bookable);
  if (filters.tri === 'prix') list = [...list].sort((a, b) => (a.price_from ?? Infinity) - (b.price_from ?? Infinity));
  if (filters.tri === 'nom') list = [...list].sort((a, b) => a.name.localeCompare(b.name));
  const pages = Math.ceil(list.length / PER_PAGE);
  const shown = showAll ? list : list.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const goTo = (n: number) => {
    setPage(n);
    document.getElementById('annuaire')?.scrollIntoView({ behavior: 'smooth' });
  };

  const label = (facet: 'countries' | 'cities' | 'sectors', v?: string) => result?.filters[facet].find((f) => f.value === v)?.label ?? v;
  const chips = [
    filters.sector && { k: 'sector', text: label('sectors', filters.sector) },
    filters.country && { k: 'country', text: label('countries', filters.country) },
    filters.city && { k: 'city', text: filters.city },
    filters.rdv && { k: 'rdv', text: 'Réservable en ligne' },
    filters.q && { k: 'q', text: `« ${filters.q} »` },
  ].filter(Boolean) as { k: keyof F; text: string }[];
  const filterCount = chips.filter((c) => c.k !== 'q' && c.k !== 'sector').length;

  return (
    <>
      <section className="cx-network text-white">
        <div className="mx-auto max-w-page px-4 pb-6 pt-6 sm:pb-12 sm:pt-16">
          <p className="mb-3 hidden items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm text-sun sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-sun" /> L’annuaire des entreprises ClientlyX
          </p>
          <h1 className="max-w-3xl font-display text-[1.7rem] font-bold leading-tight sm:text-5xl">
            Que cherchez-vous <em className="not-italic text-sun sm:italic">aujourd’hui</em> ?
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-white/80 sm:mt-3 sm:text-lg">Les pros de votre ville, leurs bons plans et la réservation en ligne, au même endroit.</p>
          {result && (
            <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs text-white/85">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-green" />
              {result.businesses.length} entreprises · {Math.max(1, result.visits_today ?? 0)} visite{(result.visits_today ?? 0) > 1 ? 's' : ''} aujourd’hui
            </p>
          )}

          {/* Ordinateur : barre de recherche complète */}
          <form
            role="search"
            className="mt-8 hidden grid-cols-[1.6fr_1fr_1fr_auto] gap-2 rounded-full bg-white p-2 text-ink shadow-float sm:grid"
            onSubmit={(e) => {
              e.preventDefault();
              set({ q });
            }}
          >
            <SearchInput q={q} setQ={setQ} />
            <PlaceSelect result={result} filters={filters} set={set} className="rounded-full border-l border-line px-4" />
            <label className="flex items-center rounded-full border-l border-line px-4">
              <span className="sr-only">Activité</span>
              <select value={filters.sector} onChange={(e) => set({ sector: e.target.value })} className="w-full bg-transparent py-3 outline-none">
                <option value="">Toutes les activités</option>
                {result?.filters.sectors.map((f) => (
                  <option key={f.value} value={f.value}>
                    {f.label} ({f.count})
                  </option>
                ))}
              </select>
            </label>
            <button type="submit" className="cx-btn rounded-full px-6 py-3">
              Rechercher
            </button>
          </form>
          {/* Recherches populaires */}
          <div className="mt-4 flex gap-2 overflow-x-auto [scrollbar-width:none] sm:mt-5 sm:flex-wrap">
            <span className="shrink-0 self-center text-xs text-white/60">Populaire :</span>
            {POPULAR.map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => {
                  setQ(w);
                  set({ q: w });
                }}
                className="shrink-0 rounded-full border border-white/25 px-3 py-1 text-xs text-white/90 transition hover:border-sun hover:text-sun sm:text-sm"
              >
                {w}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Téléphone : recherche collée en haut + bouton Filtres */}
      <div className="sticky top-16 z-20 border-b border-line bg-white/95 px-4 py-2 backdrop-blur sm:hidden">
        <div className="flex gap-2">
          <form
            role="search"
            className="flex flex-1 items-center rounded-full border border-line bg-soft"
            onSubmit={(e) => {
              e.preventDefault();
              set({ q });
              (document.activeElement as HTMLElement | null)?.blur();
            }}
          >
            <SearchInput q={q} setQ={setQ} compact />
          </form>
          <button type="button" onClick={() => setSheet(true)} className="relative flex items-center gap-1.5 rounded-full border border-line px-4 text-sm font-semibold">
            <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M4 6h16M7 12h10M10 18h4" />
            </svg>
            Filtres
            {filterCount > 0 && <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-green text-xs text-white">{filterCount}</span>}
          </button>
        </div>
      </div>

      {/* Espace pub sous la recherche : bandeau défilant (sponsorisés + annonce ClientlyX) */}
      <Featured businesses={(result?.businesses ?? []).filter((b) => b.featured)} avatar={(b) => <Avatar name={b.name} url={b.logo_url} size="h-8 w-8 text-xs" />} />

      {!filters.q && !filters.sector && result && result.filters.sectors.length > 1 && (
        <section className="mx-auto max-w-page px-4 py-4 sm:py-6">
          <SectionHead title="Explorer par activité" sub="Touchez une activité pour voir les pros de votre ville." />
          <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3 lg:grid-cols-6">
            {result.filters.sectors.map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() => set({ sector: f.value })}
                className="flex flex-col items-center gap-1 rounded-2xl border border-line bg-white p-3 text-center shadow-card transition hover:border-green active:scale-95"
              >
                <span aria-hidden className="text-2xl sm:text-3xl">{SECTOR_ICONS[f.value] ?? '✨'}</span>
                <span className="line-clamp-2 text-[11px] font-semibold leading-tight sm:text-sm">{f.label}</span>
                <span className="text-[10px] text-muted sm:text-xs">{f.count} pro{f.count > 1 ? 's' : ''}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {!filters.q && <HomeDeals country={filters.country} city={filters.city} sector={filters.sector} />}
      {!filters.q && !filters.sector && <HomeEvents city={filters.city} />}

      {/* Réservables en ligne : accès direct à la prise de RDV */}
      {!filters.q && !filters.rdv && result && result.businesses.filter((b) => b.bookable).length > 0 && (
        <section className="mx-auto max-w-page py-4 sm:py-6">
          <div className="px-4">
            <SectionHead title="📅 Réservez en ligne" sub="Choisissez un créneau, la confirmation arrive sur WhatsApp." action={{ label: 'Voir tout', onClick: () => set({ rdv: '1' }) }} />
          </div>
          <div className="flex snap-x gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">
            {result.businesses.filter((b) => b.bookable).slice(0, 10).map((b) => (
              <div key={b.slug} className="w-72 shrink-0 snap-start sm:w-80">
                <BusinessCard b={b} />
              </div>
            ))}
          </div>
        </section>
      )}

      <section id="annuaire" className="mx-auto max-w-page scroll-mt-32 px-4 pb-20">
        <div className="border-t border-line pt-6 sm:pt-8">
          <SectionHead title="Toutes les entreprises" sub="Filtrez par activité, ville ou réservation en ligne." />
        </div>
      {/* Activités : une rangée qui défile au doigt */}
      {result && result.filters.sectors.length > 0 && (
        <div className="-mx-4">
          <div className="flex snap-x gap-2 overflow-x-auto px-4 pb-3 [scrollbar-width:none] sm:flex-wrap">
            <SectorChip icon="🔎" text="Tout" active={!filters.sector} onClick={() => set({ sector: '' })} />
            {result.filters.sectors.map((f) => (
              <SectorChip key={f.value} icon={SECTOR_ICONS[f.value] ?? '✨'} text={f.label} count={f.count} active={filters.sector === f.value} onClick={() => set({ sector: filters.sector === f.value ? '' : f.value })} />
            ))}
          </div>
        </div>
      )}

        {/* Villes rapides (téléphone) */}
        {result && result.filters.cities.length > 1 && (
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-3 [scrollbar-width:none] sm:hidden">
            {result.filters.cities.slice(0, 12).map((c) => (
              <button key={c.value} type="button" onClick={() => set({ city: filters.city === c.value ? '' : c.value })} className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${filters.city === c.value ? 'bg-navy text-white' : 'bg-soft text-ink'}`}>
                📍 {c.label}
              </button>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold sm:text-2xl">
            {result ? `${list.length} entreprise${list.length > 1 ? 's' : ''}` : 'Entreprises'}
          </h2>
          <div className="hidden items-center gap-3 text-sm sm:flex">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={!!filters.rdv} onChange={(e) => set({ rdv: e.target.checked ? '1' : '' })} />
              Réservable en ligne
            </label>
            <SortSelect filters={filters} set={set} />
          </div>
        </div>

        {chips.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {chips.map((c) => (
              <button
                key={c.k}
                type="button"
                onClick={() => {
                  if (c.k === 'q') setQ('');
                  set({ [c.k]: '' } as F);
                }}
                className="inline-flex items-center gap-1 rounded-full bg-navy px-3 py-1 text-xs font-semibold text-white"
              >
                {c.text} <span aria-hidden>×</span>
                <span className="sr-only">Retirer ce filtre</span>
              </button>
            ))}
            <button
              type="button"
              className="text-xs font-semibold text-green-text underline"
              onClick={() => {
                setQ('');
                router.replace(`${pathname}#annuaire`, { scroll: false });
              }}
            >
              Tout effacer
            </button>
          </div>
        )}
        {isMock && <p className="mt-2 text-sm text-muted">Aperçu avec des entreprises d’exemple : l’annuaire réel s’affiche une fois le site relié à ClientlyX.</p>}
        {error && <p className="mt-6 rounded-xl bg-warn-soft p-4 text-warn">L’annuaire est momentanément indisponible. Réessayez dans un instant.</p>}

        {!result && !error && (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-40 animate-pulse rounded-2xl bg-soft sm:h-64" />
            ))}
          </div>
        )}

        {result && list.length === 0 && (
          <div className="mt-6 rounded-2xl border border-dashed border-line p-8 text-center text-muted">
            Aucune entreprise ne correspond à cette recherche pour l’instant. Essayez un autre mot ou retirez un filtre.
          </div>
        )}

        {shown.length > 0 && (
          <>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
              {shown.map((b) => (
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
                  className="cx-btn-ghost w-full sm:w-auto"
                  onClick={() => {
                    setShowAll(!showAll);
                    setPage(1);
                  }}
                >
                  {showAll ? 'Afficher par pages' : `Voir tout (${list.length} entreprises)`}
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* Panneau des filtres (téléphone) */}
      {sheet && (
        <div className="fixed inset-0 z-50 sm:hidden" role="dialog" aria-modal="true" aria-label="Filtres">
          <button type="button" aria-label="Fermer" className="absolute inset-0 bg-navy/60" onClick={() => setSheet(false)} />
          <div className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-3xl bg-white p-5 pb-8 shadow-float">
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-line" />
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold">Filtres</h2>
              <button type="button" className="text-sm font-semibold text-green-text" onClick={() => router.replace(`${pathname}${filters.q ? `?q=${encodeURIComponent(filters.q)}` : ''}#annuaire`, { scroll: false })}>
                Réinitialiser
              </button>
            </div>

            <SheetGroup title="Pays">
              {result?.filters.countries.map((c) => (
                <Pill key={c.value} active={filters.country === c.value} onClick={() => set({ country: filters.country === c.value ? '' : c.value })}>
                  {c.label} <span className="opacity-60">{c.count}</span>
                </Pill>
              ))}
            </SheetGroup>
            <SheetGroup title="Ville">
              {result?.filters.cities.map((c) => (
                <Pill key={c.value} active={filters.city === c.value} onClick={() => set({ city: filters.city === c.value ? '' : c.value })}>
                  {c.label} <span className="opacity-60">{c.count}</span>
                </Pill>
              ))}
            </SheetGroup>
            <SheetGroup title="Activité">
              {result?.filters.sectors.map((c) => (
                <Pill key={c.value} active={filters.sector === c.value} onClick={() => set({ sector: filters.sector === c.value ? '' : c.value })}>
                  {SECTOR_ICONS[c.value] ?? '✨'} {c.label}
                </Pill>
              ))}
            </SheetGroup>
            <SheetGroup title="Options">
              <Pill active={!!filters.rdv} onClick={() => set({ rdv: filters.rdv ? '' : '1' })}>
                📅 Réservable en ligne
              </Pill>
            </SheetGroup>
            <SheetGroup title="Trier par">
              {[
                ['', 'Pertinence'],
                ['prix', 'Prix le plus bas'],
                ['nom', 'Nom (A → Z)'],
              ].map(([v, t]) => (
                <Pill key={v} active={(filters.tri ?? '') === v} onClick={() => set({ tri: v })}>
                  {t}
                </Pill>
              ))}
            </SheetGroup>

            <button type="button" className="cx-btn sticky bottom-0 mt-6 w-full py-3.5 text-base" onClick={() => setSheet(false)}>
              Voir {list.length} entreprise{list.length > 1 ? 's' : ''}
            </button>
          </div>
        </div>
      )}
    </>
  );
}

function SectionHead({ title, sub, action }: { title: string; sub?: string; action?: { label: string; onClick: () => void } }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <div>
        <h2 className="font-display text-lg font-bold sm:text-2xl">{title}</h2>
        {sub && <p className="text-xs text-muted sm:text-sm">{sub}</p>}
      </div>
      {action && (
        <button type="button" onClick={action.onClick} className="shrink-0 text-sm font-semibold text-green-text hover:underline">
          {action.label} →
        </button>
      )}
    </div>
  );
}

function SearchInput({ q, setQ, compact = false }: { q: string; setQ: (v: string) => void; compact?: boolean }) {
  return (
    <label className={`flex w-full items-center gap-2 ${compact ? 'px-3' : 'rounded-full px-4'}`}>
      <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-muted" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </svg>
      <span className="sr-only">Rechercher</span>
      <input
        type="search"
        enterKeyHint="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={compact ? 'Prestation, entreprise, ville…' : 'Prestation, entreprise… (tresses, coaching)'}
        className={`w-full bg-transparent outline-none ${compact ? 'py-2.5 text-[16px]' : 'py-3'}`}
      />
    </label>
  );
}

function PlaceSelect({ result, filters, set, className }: { result: { filters: Facets } | null; filters: F; set: (c: F) => void; className: string }) {
  const place = filters.city ? `v:${filters.city}` : filters.country ? `c:${filters.country}` : '';
  return (
    <label className={`flex items-center ${className}`}>
      <span className="sr-only">Pays ou ville</span>
      <select
        value={place}
        onChange={(e) => {
          const v = e.target.value;
          set({ country: v.startsWith('c:') ? v.slice(2) : '', city: v.startsWith('v:') ? v.slice(2) : '' });
        }}
        className="w-full bg-transparent py-3 outline-none"
      >
        <option value="">Tous les pays et villes</option>
        {result && result.filters.countries.length > 0 && (
          <optgroup label="Pays">
            {result.filters.countries.map((f) => (
              <option key={f.value} value={`c:${f.value}`}>
                {f.label} ({f.count})
              </option>
            ))}
          </optgroup>
        )}
        {result && result.filters.cities.length > 0 && (
          <optgroup label="Villes">
            {result.filters.cities.map((f) => (
              <option key={f.value} value={`v:${f.value}`}>
                {f.label} ({f.count})
              </option>
            ))}
          </optgroup>
        )}
      </select>
    </label>
  );
}

function SortSelect({ filters, set }: { filters: F; set: (c: F) => void }) {
  return (
    <select value={filters.tri ?? ''} onChange={(e) => set({ tri: e.target.value })} className="rounded-lg border border-line bg-white px-2 py-1.5" aria-label="Trier">
      <option value="">Pertinence</option>
      <option value="prix">Prix le plus bas</option>
      <option value="nom">Nom (A → Z)</option>
    </select>
  );
}

function SectorChip({ icon, text, count, active, onClick }: { icon: string; text: string; count?: number; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex shrink-0 snap-start items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-medium transition ${active ? 'border-navy bg-navy text-white' : 'border-line bg-white text-ink hover:border-green'}`}
    >
      <span aria-hidden>{icon}</span>
      {text}
      {count !== undefined && <span className="text-xs opacity-60">{count}</span>}
    </button>
  );
}

function SheetGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-5">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">{title}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Pill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={active} className={`rounded-full border px-3.5 py-2 text-sm ${active ? 'border-navy bg-navy text-white' : 'border-line bg-white text-ink'}`}>
      {children}
    </button>
  );
}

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

/* Carte d'entreprise : en ligne sur téléphone (image à gauche), en colonne sur ordinateur. */
function BusinessCard({ b }: { b: Business }) {
  const from = formatPrice(b.price_from);
  return (
    <Link
      href={`/entreprise/?s=${encodeURIComponent(b.slug)}`}
      className="group flex h-full overflow-hidden rounded-2xl border border-line bg-white shadow-card transition active:scale-[0.99] sm:flex-col sm:hover:-translate-y-0.5 sm:hover:border-green"
    >
      <div className="relative w-28 shrink-0 overflow-hidden bg-navy sm:h-28 sm:w-auto">
        <img src={sectorCover(b.sector)} alt="" loading="lazy" className="h-full w-full object-cover opacity-70 transition duration-500 group-hover:scale-105" />
        <span className="absolute left-2 top-2 hidden rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-ink sm:inline-block">{b.sector_label}</span>
        <span className="absolute bottom-2 left-2 sm:hidden">
          <Avatar name={b.name} url={b.logo_url} size="h-10 w-10 text-sm" />
        </span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col p-3 sm:p-5 sm:pt-0">
        <div className="relative z-10 hidden items-end gap-3 sm:-mt-7 sm:flex">
          <Avatar name={b.name} url={b.logo_url} size="h-14 w-14 text-lg" />
          <p className="truncate pb-1 text-sm text-muted">{[...b.cities, b.country_label].filter(Boolean).join(', ')}</p>
        </div>
        <h3 className="truncate font-display text-base font-bold group-hover:text-green-text sm:mt-3 sm:text-lg">{b.name}</h3>
        <p className="truncate text-xs text-muted sm:hidden">
          {SECTOR_ICONS[b.sector] ?? '✨'} {b.sector_label} · {b.cities[0] ?? b.country_label}
        </p>
        {(b.slogan || b.description) && <p className="mt-1 line-clamp-2 text-sm text-ink/75">{b.slogan || b.description}</p>}
        <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-2 text-xs sm:gap-2 sm:pt-4">
          {b.featured && <span className="rounded-full bg-sun px-2 py-0.5 font-semibold text-navy sm:px-2.5 sm:py-1">⭐ À la une</span>}
          {b.bookable && <span className="rounded-full bg-green-soft px-2 py-0.5 font-semibold text-green-text sm:px-2.5 sm:py-1">📅 Réservation en ligne</span>}
          {b.services_count > 0 && <span className="hidden rounded-full bg-blue-soft px-2.5 py-1 text-blue-text sm:inline-block">{b.services_count} prestation{b.services_count > 1 ? 's' : ''}</span>}
          {from && b.price_from! > 0 && <span className="text-muted">dès {from}</span>}
        </div>
      </div>
    </Link>
  );
}
