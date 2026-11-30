'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import { useEffect, useMemo, useState } from 'react';
import { Avatar } from '@/components/Avatar';
import { FeedCard } from '@/components/HomeFeed';
import type { Pin } from '@/components/ResultsMap';
import { km, useGeo } from '@/lib/geo';
import { type Business, type FeedItem, REQUEST_CATEGORIES, feedHref, formatPrice, getFeed, listBusinesses, norm } from '@/lib/api';

// Activités de ConnectlyX (mêmes clés que les univers de l'API).
const UNIVERSES = REQUEST_CATEGORIES.filter((c) => c.value !== 'autre');

// Carte chargée à part (Leaflet), seulement sur cette page et dans le navigateur.
const ResultsMap = dynamic(() => import('@/components/ResultsMap').then((m) => m.ResultsMap), { ssr: false, loading: () => <div className="h-full animate-pulse rounded-2xl bg-soft" /> });
const PIN_COLOR: Record<string, string> = { sponsored: '#C99700', deal: '#E8590C', offer: '#5B3A86', event: '#0CA678', request: '#1C7ED6', business: '#2B1A3D' };

/*
 * « Voir tout » : recherche unifiée sur les services, bons plans, services
 * sponsorisés et entreprises, filtre par type avec compteurs.
 * Deux appels en parallèle, filtrage instantané dans le navigateur.
 */

type Type = 'all' | 'sponsored' | 'deal' | 'offer' | 'business' | 'coach';
const TYPES: { key: Type; label: string }[] = [
  { key: 'all', label: 'Tout' },
  { key: 'sponsored', label: '⭐ Sponsorisés' },
  { key: 'deal', label: '🔥 Bons plans' },
  { key: 'offer', label: '🏷️ Services' },
  { key: 'business', label: '🏪 Entreprises' },
  { key: 'coach', label: '🧑‍🏫 Coachs' },
];

export function AllResults() {
  const params = useSearchParams();
  const [q, setQ] = useState(params.get('q') ?? '');
  const [type, setType] = useState<Type>((params.get('type') as Type) || 'all');
  const [uni, setUni] = useState(params.get('activite') ?? '');
  const [feed, setFeed] = useState<FeedItem[] | null>(null);
  const [biz, setBiz] = useState<Business[]>([]);
  const [mapOpen, setMapOpen] = useState(false);
  // Le menu du haut (Bons plans, Entreprises, Coachs) change l'adresse : la page suit le filtre choisi.
  useEffect(() => {
    setType((params.get('type') as Type) || 'all');
    setUni(params.get('activite') ?? '');
    setQ(params.get('q') ?? '');
  }, [params]);
  // La carte n'est montée que visible (ordinateur, ou bouton « Voir sur la carte ») : taille juste, rien de chargé sinon.
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const on = () => setWide(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  useEffect(() => {
    Promise.all([getFeed({ country: 'GA' }), listBusinesses({ country: 'GA' })])
      .then(([f, b]) => {
        setFeed(f.items);
        setBiz(b.businesses);
      })
      .catch(() => setFeed([]));
  }, []);

  // Position automatique : à pertinence égale, les plus proches d'abord.
  const geo = useGeo();
  const dist = (p?: { lat: number; lng: number } | null) => (geo.pos && p ? km(geo.pos, p) : Infinity);
  const needle = norm(q.trim());
  const items = useMemo(() => (feed ?? []).filter((i) => (!uni || i.business.univers === uni) && (!needle || norm(`${i.title} ${i.text ?? ''} ${i.business.name} ${i.business.sector_label} ${i.business.city ?? ''}`).includes(needle))), [feed, needle, uni]);
  const companies = useMemo(() => biz.filter((b) => (!uni || b.univers === uni) && (!needle || norm(`${b.name} ${b.description} ${b.sector_label} ${b.cities.join(' ')}`).includes(needle))).sort((a, b) => (geo.pos ? dist(a.point) - dist(b.point) : 0)), [biz, needle, uni, geo.pos]);
  const isCoach = (b: Business) => b.profile === 'independant';
  const pros = (t: Type) => (t === 'coach' ? companies.filter(isCoach) : t === 'business' ? companies.filter((b) => !isCoach(b)) : companies);
  const count = (t: Type) => (t === 'all' ? items.length + companies.length : t === 'business' || t === 'coach' ? pros(t).length : items.filter((i) => i.kind === t).length);
  const shown = type === 'all' ? items : type === 'business' || type === 'coach' ? [] : items.filter((i) => i.kind === type);
  const listed = type === 'all' || type === 'business' || type === 'coach' ? pros(type) : [];
  const pins: Pin[] = useMemo(() => {
    const out: Pin[] = [];
    for (const i of shown) {
      const pt = i.business.point;
      if (pt) out.push({ id: i.id, lat: pt.lat, lng: pt.lng, color: PIN_COLOR[i.kind], href: feedHref(i), title: `${i.business.name} · ${i.title}`, label: i.title.length > 22 ? `${i.title.slice(0, 21)}…` : i.title, sub: formatPrice(i.price) });
    }
    {
      for (const b of listed) if (b.point) out.push({ id: `b-${b.slug}`, lat: b.point.lat, lng: b.point.lng, color: PIN_COLOR.business, href: `/entreprise/?s=${encodeURIComponent(b.slug)}`, title: b.name, label: b.name.length > 22 ? `${b.name.slice(0, 21)}…` : b.name, sub: b.price_from ? `dès ${formatPrice(b.price_from)}` : null });
    }
    return out.slice(0, 150);
  }, [shown, listed]);

  return (
    <div className="mx-auto max-w-page px-4 py-4 md:py-8">
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Coiffure, massage, coach, photographe…" className="cx-input" aria-label="Rechercher" autoFocus={!params.get('type')} />
      <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        {TYPES.map((t) => (
          <button key={t.key} type="button" className="cx-chip shrink-0" aria-pressed={type === t.key} onClick={() => setType(t.key)}>
            {t.label} <span className="text-xs opacity-70">{feed ? count(t.key) : ''}</span>
          </button>
        ))}
      </div>
      <div className="-mx-4 mt-2 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        <button type="button" className="cx-chip shrink-0" aria-pressed={!uni} onClick={() => setUni('')}>Toutes les activités</button>
        {UNIVERSES.map((u) => (
          <button key={u.value} type="button" className="cx-chip shrink-0" aria-pressed={uni === u.value} onClick={() => setUni(uni === u.value ? '' : u.value)}>
            {u.icon} {u.label}
          </button>
        ))}
      </div>
      <p className="mb-3 mt-3 text-xs text-muted md:text-sm">Triés par mise en avant : services sponsorisés et bons plans, puis services et entreprises.</p>

      <button type="button" onClick={() => setMapOpen(!mapOpen)} className="cx-btn-ghost mb-3 w-full md:hidden">{mapOpen ? '☰ Voir la liste' : `🗺️ Voir sur la carte (${pins.length})`}</button>
      <div className="md:grid md:grid-cols-[1fr_420px] md:gap-5">
      <div className={`min-w-0 ${mapOpen ? 'hidden md:block' : ''}`}>
      {feed === null ? (
        <div className="grid gap-4 md:grid-cols-2">{[0, 1, 2].map((n) => <div key={n} className="h-72 animate-pulse rounded-2xl bg-soft" />)}</div>
      ) : (
        <>
          {shown.length > 0 && (
            <div className="grid gap-4 md:grid-cols-2">
              {shown.map((i) => <FeedCard key={i.id} i={i} from={geo.pos} />)}
            </div>
          )}
          {listed.length > 0 && (
            <>
              <h2 className={`mb-3 font-display text-lg font-bold ${shown.length ? 'mt-6' : ''}`}>{type === 'coach' ? 'Coachs indépendants' : 'Entreprises'}</h2>
              <div className="grid gap-3 md:grid-cols-2">
                {listed.slice(0, 30).map((b) => (
                  <Link key={b.slug} href={`/entreprise/?s=${encodeURIComponent(b.slug)}`} prefetch={false} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3 shadow-card">
                    <Avatar name={b.name} url={b.logo_url} size="h-12 w-12 text-sm" />
                    <span className="min-w-0 flex-1">
                      <b className="block truncate">{b.name} {b.featured && <span className="ml-1 rounded-full bg-sun px-2 py-0.5 text-[10px] text-navy">À la une</span>}</b>
                      <span className="block truncate text-xs text-muted">{b.sector_label} · {b.cities[0] ?? b.country_label}</span>
                    </span>
                    ›
                  </Link>
                ))}
              </div>
            </>
          )}
          {count(type) === 0 && (
            <div className="rounded-2xl bg-soft p-6 text-center">
              <p className="text-muted">Aucun résultat pour cette recherche.</p>
              <Link href="/explorer/" className="mt-2 inline-block font-semibold text-green-text">Voir toutes les entreprises →</Link>
            </div>
          )}
        </>
      )}
      </div>
      <div className={`${mapOpen ? 'block' : 'hidden'} h-[65vh] md:sticky md:top-20 md:block md:h-[calc(100vh-7rem)]`}>
        {(mapOpen || wide) && <ResultsMap pins={pins} className="h-full w-full" />}
        <p className="mt-1 text-xs text-muted">{pins.length} résultat{pins.length > 1 ? 's' : ''} placé{pins.length > 1 ? 's' : ''} sur la carte.</p>
      </div>
      </div>
    </div>
  );
}
