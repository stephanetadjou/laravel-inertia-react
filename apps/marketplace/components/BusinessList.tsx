'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { type MouseEvent, useEffect, useMemo, useState } from 'react';
import { Avatar } from '@/components/Avatar';
import type { Pin } from '@/components/ResultsMap';
import { type Business, type Facets, MODES, formatPrice, listBusinesses, track, waLink } from '@/lib/api';
import { formatKm, km, useGeo } from '@/lib/geo';
import { UNIVERSES } from '@/lib/universes';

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
const KEYS = ['q', 'type', 'activite', 'pour', 'cat', 'ville', 'quartier', 'quand', 'prix', 'bonplan', 'rdv', 'tri'] as const;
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

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function nextDays(hours: Hours | null | undefined): { date: string; label: string; am: boolean; pm: boolean }[] {
  const out = [];
  for (let i = 0; i < 3; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const wd = d.getDay() === 0 ? 7 : d.getDay();
    const h = hours?.[wd] ?? hours?.[String(wd)] ?? null;
    const label = i === 0 ? 'Auj.' : d.toLocaleDateString('fr-FR', { weekday: 'short' }).replace('.', '').replace(/^./, (c) => c.toUpperCase()) + ` ${String(d.getDate()).padStart(2, '0')}`;
    out.push({ date: iso(d), label, am: !!h && h.open < '12:00', pm: !!h && h.close > '13:00' });
  }
  return out;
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
        (!f.pour || (b.tags ?? []).includes(f.pour) || (b.tags ?? []).includes('mixte')) &&
        (!f.cat || (b.tags ?? []).includes(f.cat)) &&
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
  }, [rows, f.type, f.activite, f.pour, f.cat, f.ville, f.quartier, f.quand, f.prix, f.bonplan, f.rdv, tri, me]);

  const pins: Pin[] = useMemo(
    () => list.filter((b) => b.point).map((b) => ({ id: b.slug, lat: b.point!.lat, lng: b.point!.lng, color: (b.deals_count ?? 0) > 0 ? '#16807A' : '#0F3D3E', href: `/entreprise/?s=${encodeURIComponent(b.slug)}`, title: b.name, label: b.name.length > 22 ? `${b.name.slice(0, 21)}…` : b.name, sub: b.price_from ? `dès ${formatPrice(b.price_from)}` : null })),
    [list],
  );
  const active = (['type', 'activite', 'pour', 'cat', 'ville', 'quartier', 'quand', 'prix', 'bonplan', 'rdv'] as Key[]).filter((k) => f[k]).length;
  const universes = facets?.sectors ?? [];

  return (
    <div className="mx-auto max-w-page px-4 py-4 md:py-6">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold md:text-3xl">{f.q ? f.q.charAt(0).toUpperCase() + f.q.slice(1) : f.activite ? (UNIVERSES.find((u) => u.key === f.activite)?.label ?? 'Les pros') : f.type === 'coach' ? 'Coachs indépendants' : 'Les pros près de chez vous'}</h1>
          {!f.ville && me && <p className="text-xs text-muted md:text-sm">📍 Près de vous{geo.zone ? ` · ${geo.zone}` : ''} : les plus proches d’abord.</p>}
          {geo.status === 'asking' && <p className="text-xs text-muted">📍 Recherche de votre position…</p>}
        </div>
        <span className="shrink-0 whitespace-nowrap text-sm text-muted">{rows ? `${list.length} résultat${list.length > 1 ? 's' : ''}` : ''}</span>
      </div>

      {/* Recherche + bouton Filtres */}
      <div className="mt-3 flex gap-2">
        <label className="flex min-w-0 flex-1 items-center gap-2 rounded-full border border-line bg-white px-4 shadow-card focus-within:border-green">
          <svg aria-hidden viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-muted" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM20 20l-4-4" /></svg>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Prestation, nom : coiffure, massage, coach…" className="min-w-0 flex-1 bg-transparent py-3 outline-none" aria-label="Rechercher un pro" />
        </label>
        <button type="button" onClick={() => setShowFilters(!showFilters)} className="shrink-0 rounded-full border border-line bg-white px-5 font-semibold shadow-card hover:border-navy/40" aria-expanded={showFilters}>
          <span aria-hidden>⚙️</span> Filtres{active ? ` (${active})` : ''}
        </button>
      </div>


      {/* Filtres : zone, heure, prix, bon plan, réservation, tri */}
      {showFilters && (
        <div className="mt-3 grid grid-cols-2 gap-3 rounded-2xl border border-line bg-white p-3 shadow-card md:p-4 lg:grid-cols-4">
      {/* Établissements ou coachs indépendants (suivi personnalisé, à domicile, en ligne) */}
      <div className="col-span-2 flex flex-wrap gap-2 lg:col-span-4">
        {TYPES.map(([v, l]) => (
          <button key={v} type="button" className="cx-chip shrink-0" aria-pressed={f.type === v} onClick={() => set({ type: v })}>{l}</button>
        ))}
      </div>

      {/* Catégories : pour qui (femme, homme, enfant), puis les spécialités par métier. */}
      {(facets?.tag_groups ?? []).map((g) => {
        const tags = (facets?.tags ?? []).filter((t) => t.group === g.key && t.value !== 'mixte');
        if (!tags.length) return null;
        const key: Key = g.key === 'pour' ? 'pour' : 'cat';
        return (
          <div key={g.key} className="col-span-2 lg:col-span-4">
            <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted">{g.label}</p>
            <div className="flex flex-wrap gap-2">
              {tags.map((t) => (
                <button key={t.value} type="button" className="cx-chip shrink-0" aria-pressed={f[key] === t.value} onClick={() => set({ [key]: f[key] === t.value ? '' : t.value })}>
                  {t.icon} {t.label}{key === 'cat' && <span className="text-xs opacity-70"> {t.count}</span>}
                </button>
              ))}
            </div>
          </div>
        );
      })}

      {/* Activités */}
      <div className="col-span-2 flex flex-wrap gap-2 lg:col-span-4">
        <button type="button" className="cx-chip shrink-0" aria-pressed={!f.activite} onClick={() => set({ activite: '' })}>Toutes</button>
        {universes.map((u) => (
          <button key={u.value} type="button" className="cx-chip shrink-0" aria-pressed={f.activite === u.value} onClick={() => set({ activite: f.activite === u.value ? '' : u.value })}>
            {ICONS[u.value] ?? '✨'} {u.label} <span className="text-xs opacity-70">{u.count}</span>
          </button>
        ))}
      </div>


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
            <button type="button" className="self-end pb-3 text-sm font-semibold text-green-text" onClick={() => set({ type: '', activite: '', pour: '', cat: '', ville: '', quartier: '', quand: '', prix: '', bonplan: '', rdv: '' })}>
              Effacer les filtres
            </button>
          )}
        </div>
      )}

      <button type="button" onClick={() => setMapOpen(!mapOpen)} className="cx-btn-ghost mt-3 w-full md:hidden">{mapOpen ? '☰ Voir la liste' : `🗺️ Voir sur la carte (${pins.length})`}</button>

      <div className="mt-4 md:grid md:grid-cols-2 md:gap-5">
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
              const vitrine = `/entreprise/?s=${encodeURIComponent(b.slug)}`;
              const reserve = (date?: string) => `/reserver/?s=${encodeURIComponent(b.slug)}${date ? `&date=${date}` : ''}`;
              const days = nextDays(b.hours);
              return (
                <article key={b.slug} className="flex flex-col gap-3 rounded-2xl border border-line bg-white p-3 shadow-card sm:flex-row sm:p-4">
                  <Link href={vitrine} prefetch={false} className="group relative block aspect-[16/10] shrink-0 overflow-hidden rounded-xl bg-blue-soft sm:w-56">
                    {(b.photos?.length ?? 0) > 0
                      ? <CardPhotos photos={b.photos!} />
                      : b.cover_url || b.logo_url
                      ? <img src={b.cover_url || b.logo_url!} alt="" loading="lazy" className="h-full w-full object-cover" />
                      : <span className="grid h-full place-items-center"><Avatar name={b.name} url={null} size="h-16 w-16 text-lg" /></span>}
                    {b.featured && <span className="absolute left-2 top-2 rounded-full bg-sun px-2 py-0.5 text-[10px] font-bold text-navy">À la une</span>}
                    {(b.deals_count ?? 0) > 0 && <span className="absolute bottom-2 left-2 rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-[#C2410C]">🔥 {b.best_discount ? `-${b.best_discount} %` : 'Bon plan'}</span>}
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <Link href={vitrine} prefetch={false} className="font-display text-lg font-bold leading-snug hover:underline">{b.name}</Link>
                    {(b.products_count ?? 0) > 0 && <span className="mt-0.5 self-start whitespace-nowrap rounded-full bg-sky-100 px-2 py-0.5 align-middle text-xs font-semibold text-sky-800">🧴 {b.products_count} produit{b.products_count! > 1 ? 's' : ''} en vente</span>}
                    {b.trains && <span className="mt-0.5 self-start whitespace-nowrap rounded-full bg-amber-100 px-2 py-0.5 align-middle text-xs font-semibold text-amber-800">🎓 Forme aussi</span>}
                    {(b.views ?? 0) > 0 && <span className="ml-2 whitespace-nowrap align-middle text-xs text-muted" title="Visites de la page">👁 {b.views} {b.views! > 1 ? 'visites' : 'visite'}</span>}
                    <p className="truncate text-sm text-muted">
                      📍 {[b.district, b.cities[0]].filter(Boolean).join(', ') || b.country_label}{d !== null ? ` · ${formatKm(d)}` : ''}
                    </p>
                    <p className="truncate text-sm text-muted">
                      {b.sector_label}{b.price_from !== null ? <> · dès <b className="text-ink">{formatPrice(b.price_from)}</b></> : null}
                      {b.profile === 'independant' && (b.modes?.length ?? 0) > 0 ? ` · ${b.modes!.map((m) => MODES[m]).filter(Boolean).join(', ')}` : ''}
                    </p>
                    {(b.services?.length ?? 0) > 0 && (
                      <ul className="mt-2 divide-y divide-line rounded-xl border border-line text-sm">
                        {b.services!.map((s) => (
                          <li key={s.id}>
                            <Link href={`${vitrine}&item=${s.id}`} prefetch={false} className="flex items-center justify-between gap-3 px-3 py-2 hover:bg-soft">
                              <span className="min-w-0 truncate font-medium">{s.name}</span>
                              <span className="shrink-0 text-muted">{[s.duration_minutes ? `${s.duration_minutes} min` : null, s.price ? formatPrice(s.price) : 'Sur devis'].filter(Boolean).join(' · ')}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                    {b.bookable && (
                      <div className="mt-2 grid w-fit grid-cols-[auto_repeat(3,4.75rem)] items-center gap-1.5 text-xs">
                        {(['am', 'pm'] as const).map((part) => (
                          <div key={part} className="contents">
                            <span className="pr-1 font-bold uppercase tracking-wide text-muted">{part === 'am' ? 'Matin' : 'Après-midi'}</span>
                            {days.map((day) => (day[part]
                              ? <Link key={day.date} href={reserve(day.date)} prefetch={false} className="rounded-md border border-blue/40 px-1 py-1.5 text-center font-semibold text-blue-text hover:bg-blue-soft">{day.label}</Link>
                              : <span key={day.date} className="rounded-md bg-soft px-1 py-1.5 text-center text-muted/60">{day.label}</span>))}
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="mt-3 flex items-center justify-between gap-2 pt-1 sm:mt-auto">
                      <Link href={vitrine} prefetch={false} className="text-sm font-semibold text-ink underline decoration-line underline-offset-4 hover:decoration-ink">Plus d’informations</Link>
                      {b.bookable
                        ? <Link href={reserve()} prefetch={false} className="rounded-xl bg-navy px-4 py-2.5 text-sm font-semibold text-white hover:bg-navy-deep">Prendre RDV</Link>
                        : waLink(b.whatsapp ?? null, `Bonjour ${b.name}, je vous ai trouvé sur Belyah (belyah.com). Je souhaiterais avoir des informations sur vos prestations et vos tarifs.`)
                          ? <a href={waLink(b.whatsapp ?? null, `Bonjour ${b.name}, je vous ai trouvé sur Belyah (belyah.com). Je souhaiterais avoir des informations sur vos prestations et vos tarifs.`)!} target="_blank" rel="noreferrer" onClick={() => track('whatsapp', b.slug)} className="rounded-xl bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-white hover:brightness-95">Contacter sur WhatsApp</a>
                          : <Link href={vitrine} prefetch={false} className="rounded-xl border border-line px-4 py-2.5 text-sm font-semibold text-ink hover:border-navy/40">Contacter</Link>}
                    </div>
                  </div>
                </article>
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

/** Photos de la carte : flèches pour les faire défiler sans ouvrir la vitrine. */
function CardPhotos({ photos }: { photos: string[] }) {
  const [n, setN] = useState(0);
  const go = (e: MouseEvent, step: number) => { e.preventDefault(); e.stopPropagation(); setN((n + step + photos.length) % photos.length); };
  return (
    <>
      <img src={photos[n]} alt="" loading="lazy" className="h-full w-full object-cover" />
      {photos.length > 1 && (
        <>
          <button type="button" aria-label="Photo précédente" onClick={(e) => go(e, -1)} className="absolute left-1.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-lg font-bold text-ink shadow">‹</button>
          <button type="button" aria-label="Photo suivante" onClick={(e) => go(e, 1)} className="absolute right-1.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-lg font-bold text-ink shadow">›</button>
          <span className="absolute bottom-2 right-2 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-semibold text-white">{n + 1}/{photos.length}</span>
        </>
      )}
    </>
  );
}
