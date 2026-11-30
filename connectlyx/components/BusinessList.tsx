'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { Avatar } from '@/components/Avatar';
import type { Pin } from '@/components/ResultsMap';
import { type Business, type Facets, MODES, formatPrice, listBusinesses } from '@/lib/api';
import { formatKm, km, useGeo } from '@/lib/geo';

/*
 * Page Entreprises : la liste des pros, la carte à côté, une recherche et des
 * filtres pour affiner (activité, zone, heure d'ouverture, prix, bon plan,
 * réservation en ligne). Un appel à l'API pour la recherche ; les autres filtres
 * s'appliquent dans le navigateur, sans attendre. Tout est gardé dans l'adresse.
 */

const ResultsMap = dynamic(() => import('@/components/ResultsMap').then((m) => m.ResultsMap), { ssr: false, loading: () => <div className="h-full animate-pulse rounded-2xl bg-soft" /> });

const ICONS: Record<string, string> = { eclat: '💇', energie: '🏋️', vitalite: '🌿', image: '📸' };
const TYPES: [string, string][] = [['', 'Tout'], ['lieu', '🏢 Établissements'], ['coach', '🧑‍🏫 Coachs indépendants']];
const WHEN: [string, string][] = [['', 'Peu importe'], ['now', 'Ouvert maintenant'], ['evening', 'Ce soir (après 18 h)'], ['sat', 'Samedi'], ['sun', 'Dimanche']];
const PRICES: [string, string][] = [['', 'Tous les prix'], ['5000', 'Dès 5 000 F ou moins'], ['10000', 'Dès 10 000 F ou moins'], ['20000', 'Dès 20 000 F ou moins'], ['50000', 'Dès 50 000 F ou moins']];
const SORTS: [string, string][] = [['near', 'Les plus proches'], ['top', 'Mis en avant'], ['price', 'Prix croissant'], ['deal', 'Meilleures réductions']];
const KEYS = ['q', 'type', 'activite', 'ville', 'quartier', 'quand', 'prix', 'bonplan', 'rdv', 'tri'] as const;
type Key = (typeof KEYS)[number];

type Hours = Record<string, { open: string; close: string } | null>;
type Row = Business & { district?: string | null; hours?: Hours | null; deals_count?: number; best_discount?: number | null };

/* Ouvert au moment demandé, d'après les horaires de la semaine (1 = lundi … 7 = dimanche). */
function openAt(hours: Hours | null | undefined, when: string): boolean {
  if (!hours) return false;
  const now = new Date();
  const today = now.getDay() === 0 ? 7 : now.getDay();
  const h = (d: number) => hours[d] ?? hours[String(d)] ?? null;
  if (when === 'sat') return !!h(6);
  if (when === 'sun') return !!h(7);
  const slot = h(today);
  if (!slot) return false;
  const time = when === 'evening' ? '18:30' : `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  return slot.open <= time && time < slot.close;
}

export function BusinessList() {
  const params = useSearchParams();
  const router = useRouter();
  const f = Object.fromEntries(KEYS.map((k) => [k, params.get(k) ?? (k === 'activite' ? params.get('sector') ?? '' : '')])) as Record<Key, string>;
  const [q, setQ] = useState(f.q);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [facets, setFacets] = useState<Facets | null>(null);
  const [error, setError] = useState(false);
  // Position demandée automatiquement : les plus proches d'abord, la zone reste modifiable dans les filtres.
  const geo = useGeo();
  const me = geo.pos;
  const tri = f.tri || (me ? 'near' : 'top');
  const [showFilters, setShowFilters] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [wide, setWide] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const on = () => setWide(mq.matches);
    on();
    // Ordinateur : les filtres sont ouverts d'emblée (place suffisante).
    if (mq.matches) setShowFilters(true);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  const set = (patch: Partial<Record<Key, string>>) => {
    const next = new URLSearchParams();
    for (const k of KEYS) {
      const v = k in patch ? patch[k] : f[k];
      if (v) next.set(k, v);
    }
    router.replace(`/explorer/${next.size ? `?${next}` : ''}`, { scroll: false });
  };

  // Recherche : un appel à l'API, 300 ms après la frappe.
  useEffect(() => {
    const t = setTimeout(() => q !== f.q && set({ q }), 300);
    return () => clearTimeout(t);
  }, [q]);
  useEffect(() => {
    let alive = true;
    setRows(null);
    listBusinesses({ q: f.q, country: 'GA' })
      .then((r) => {
        if (!alive) return;
        setRows(r.businesses as Row[]);
        setFacets(r.filters);
      })
      .catch(() => alive && setError(true));
    return () => {
      alive = false;
    };
  }, [f.q]);

  const locate = () => {
    geo.retry();
    set({ tri: 'near' });
  };

  const list = useMemo(() => {
    const quartier = f.quartier.trim().toLowerCase();
    const out = (rows ?? []).filter(
      (b) =>
        (!f.type || (f.type === 'coach') === (b.profile === 'independant')) &&
        (!f.activite || b.univers === f.activite) &&
        (!f.ville || b.cities.some((c) => c.toLowerCase() === f.ville.toLowerCase())) &&
        (!quartier || `${b.district ?? ''} ${b.description}`.toLowerCase().includes(quartier)) &&
        (!f.quand || openAt(b.hours, f.quand)) &&
        (!f.prix || (b.price_from !== null && b.price_from <= Number(f.prix))) &&
        (!f.bonplan || (b.deals_count ?? 0) > 0) &&
        (!f.rdv || b.bookable),
    );
    const dist = (b: Row) => (me && b.point ? km(me, b.point) : Infinity);
    if (tri === 'near') out.sort((a, b) => dist(a) - dist(b));
    else if (tri === 'price') out.sort((a, b) => (a.price_from ?? Infinity) - (b.price_from ?? Infinity));
    else if (tri === 'deal') out.sort((a, b) => (b.best_discount ?? 0) - (a.best_discount ?? 0));
    return out;
  }, [rows, f.type, f.activite, f.ville, f.quartier, f.quand, f.prix, f.bonplan, f.rdv, tri, me]);

  const pins: Pin[] = useMemo(
    () => list.filter((b) => b.point).map((b) => ({ id: b.slug, lat: b.point!.lat, lng: b.point!.lng, color: (b.deals_count ?? 0) > 0 ? '#E8590C' : '#2B1A3D', href: `/entreprise/?s=${encodeURIComponent(b.slug)}`, title: b.name, label: b.name.length > 22 ? `${b.name.slice(0, 21)}…` : b.name, sub: b.price_from ? `dès ${formatPrice(b.price_from)}` : null })),
    [list],
  );
  const active = (['ville', 'quartier', 'quand', 'prix', 'bonplan', 'rdv'] as Key[]).filter((k) => f[k]).length;
  const universes = facets?.sectors ?? [];

  return (
    <div className="mx-auto max-w-page px-4 py-4 md:py-6">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold md:text-3xl">{f.type === 'coach' ? 'Coachs indépendants' : 'Entreprises et coachs'}</h1>
          {!f.ville && me && <p className="text-xs text-muted md:text-sm">📍 Près de vous{geo.zone ? ` · ${geo.zone}` : ''} : les plus proches d’abord.</p>}
          {geo.status === 'asking' && <p className="text-xs text-muted">📍 Recherche de votre position…</p>}
        </div>
        <span className="shrink-0 whitespace-nowrap text-sm text-muted">{rows ? `${list.length} résultat${list.length > 1 ? 's' : ''}` : ''}</span>
      </div>

      {/* Recherche + bouton Filtres */}
      <div className="mt-3 flex gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nom, prestation : coiffure, massage, coach…" className="cx-input min-w-0 flex-1" aria-label="Rechercher une entreprise" />
        <button type="button" onClick={() => setShowFilters(!showFilters)} className="cx-btn-ghost shrink-0 px-4" aria-expanded={showFilters}>
          ⚙️ Filtres{active ? ` (${active})` : ''}
        </button>
      </div>

      {/* Établissements ou coachs indépendants (suivi personnalisé, à domicile, en ligne) */}
      <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        {TYPES.map(([v, l]) => (
          <button key={v} type="button" className="cx-chip shrink-0" aria-pressed={f.type === v} onClick={() => set({ type: v })}>{l}</button>
        ))}
      </div>

      {/* Activités */}
      <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        <button type="button" className="cx-chip shrink-0" aria-pressed={!f.activite} onClick={() => set({ activite: '' })}>Toutes</button>
        {universes.map((u) => (
          <button key={u.value} type="button" className="cx-chip shrink-0" aria-pressed={f.activite === u.value} onClick={() => set({ activite: f.activite === u.value ? '' : u.value })}>
            {ICONS[u.value] ?? '✨'} {u.label} <span className="text-xs opacity-70">{u.count}</span>
          </button>
        ))}
      </div>

      {/* Filtres : zone, heure, prix, bon plan, réservation, tri */}
      {showFilters && (
        <div className="mt-3 grid grid-cols-2 gap-3 rounded-2xl border border-line bg-white p-3 shadow-card md:p-4 lg:grid-cols-4">
          <label className="text-sm font-semibold">
            Ville
            <select className="cx-input mt-1" value={f.ville} onChange={(e) => set({ ville: e.target.value })}>
              <option value="">Toutes les villes</option>
              {(facets?.cities ?? []).map((c) => <option key={c.value} value={c.value}>{c.label} ({c.count})</option>)}
            </select>
          </label>
          <label className="text-sm font-semibold">
            Quartier
            <input className="cx-input mt-1" defaultValue={f.quartier} onBlur={(e) => set({ quartier: e.target.value.trim() })} onKeyDown={(e) => e.key === 'Enter' && set({ quartier: (e.target as HTMLInputElement).value.trim() })} placeholder="Louis, Glass, Akanda…" />
          </label>
          <label className="text-sm font-semibold">
            Ouvert
            <select className="cx-input mt-1" value={f.quand} onChange={(e) => set({ quand: e.target.value })}>
              {WHEN.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
          <label className="text-sm font-semibold">
            Prix
            <select className="cx-input mt-1" value={f.prix} onChange={(e) => set({ prix: e.target.value })}>
              {PRICES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
          <div className="col-span-2 flex flex-wrap items-center gap-2">
            <button type="button" className="cx-chip" aria-pressed={!!f.bonplan} onClick={() => set({ bonplan: f.bonplan ? '' : '1' })}>🔥 Bon plan ou promo</button>
            <button type="button" className="cx-chip" aria-pressed={!!f.rdv} onClick={() => set({ rdv: f.rdv ? '' : '1' })}>📅 Réservation en ligne</button>
            <button type="button" className="cx-chip" aria-pressed={!!me && tri === 'near'} onClick={locate}>{geo.status === 'asking' ? '…' : '📍 Autour de moi'}</button>
            {(geo.status === 'denied' || geo.status === 'unavailable') && <span className="text-xs text-warn">Position introuvable : autorisez la localisation ou choisissez une ville.</span>}
          </div>
          <label className="text-sm font-semibold">
            Trier par
            <select className="cx-input mt-1" value={tri} onChange={(e) => (e.target.value === 'near' && !me ? locate() : set({ tri: e.target.value }))}>
              {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
          {active > 0 && (
            <button type="button" className="self-end pb-3 text-sm font-semibold text-green-text" onClick={() => set({ ville: '', quartier: '', quand: '', prix: '', bonplan: '', rdv: '' })}>
              Effacer les filtres
            </button>
          )}
        </div>
      )}

      <button type="button" onClick={() => setMapOpen(!mapOpen)} className="cx-btn-ghost mt-3 w-full md:hidden">{mapOpen ? '☰ Voir la liste' : `🗺️ Voir sur la carte (${pins.length})`}</button>

      <div className="mt-4 md:grid md:grid-cols-[1fr_420px] md:gap-5">
        <div className={`min-w-0 ${mapOpen ? 'hidden md:block' : ''}`}>
          {error && <p className="rounded-2xl bg-soft p-6 text-center text-muted">La liste est momentanément indisponible. Réessayez dans un instant.</p>}
          {rows === null && !error && <div className="space-y-3">{[0, 1, 2, 3].map((n) => <div key={n} className="h-28 animate-pulse rounded-2xl bg-soft" />)}</div>}
          {rows && list.length === 0 && (
            <div className="rounded-2xl bg-soft p-6 text-center">
              <p className="text-muted">Aucune entreprise ne correspond à ces critères.</p>
              <button type="button" className="mt-2 font-semibold text-green-text" onClick={() => { setQ(''); set({ q: '', activite: '', ville: '', quartier: '', quand: '', prix: '', bonplan: '', rdv: '' }); }}>Tout afficher</button>
            </div>
          )}
          <div className="space-y-3">
            {list.map((b) => {
              const d = me && b.point ? km(me, b.point) : null;
              const open = openAt(b.hours, 'now');
              return (
                <Link key={b.slug} href={`/entreprise/?s=${encodeURIComponent(b.slug)}`} prefetch={false} className="flex gap-3 rounded-2xl border border-line bg-white p-3 shadow-card transition hover:border-green md:p-4">
                  <Avatar name={b.name} url={b.logo_url} size="h-16 w-16 text-base md:h-20 md:w-20" />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-start gap-2">
                      <b className="min-w-0 flex-1 truncate font-display text-base md:text-lg">{b.name}</b>
                      {b.featured && <span className="shrink-0 rounded-full bg-sun px-2 py-0.5 text-[10px] font-bold text-navy">À la une</span>}
                      {b.profile === 'independant' && <span className="shrink-0 rounded-full bg-[#EDE7F6] px-2 py-0.5 text-[10px] font-bold text-[#5B3A86]">🧑‍🏫 Indépendant</span>}
                    </span>
                    <span className="block truncate text-xs text-muted md:text-sm">
                      {ICONS[b.univers ?? ''] ?? '✨'} {b.sector_label} · 📍 {[b.district, b.cities[0]].filter(Boolean).join(', ') || b.country_label}
                      {d !== null ? ` · ${formatKm(d)}` : ''}
                    </span>
                    {b.profile === 'independant' && (b.modes?.length ?? 0) > 0 && <span className="block truncate text-xs text-muted">{b.modes!.map((m) => MODES[m]).filter(Boolean).join(' · ')}</span>}
                    {b.slogan && <span className="mt-0.5 hidden truncate text-sm md:block">{b.slogan}</span>}
                    <span className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs">
                      {b.price_from !== null && <span className="font-semibold">dès {formatPrice(b.price_from)}</span>}
                      {(b.deals_count ?? 0) > 0 && <span className="rounded-full bg-[#FFE8CC] px-2 py-0.5 font-bold text-[#C2410C]">🔥 {b.best_discount ? `-${b.best_discount} %` : 'Bon plan'}</span>}
                      {b.bookable && <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">📅 Réservable</span>}
                      <span className={`rounded-full px-2 py-0.5 font-semibold ${open ? 'bg-blue-soft text-blue-text' : 'bg-soft text-muted'}`}>{open ? 'Ouvert' : 'Fermé'}</span>
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
        <div className={`${mapOpen ? 'block' : 'hidden'} h-[65vh] md:sticky md:top-20 md:block md:h-[calc(100vh-7rem)]`}>
          {(mapOpen || wide) && <ResultsMap pins={pins} className="h-full w-full" />}
          <p className="mt-1 text-xs text-muted">{pins.length} entreprise{pins.length > 1 ? 's' : ''} sur la carte · en orange : bon plan en cours.</p>
        </div>
      </div>
    </div>
  );
}
