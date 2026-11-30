'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import { useEffect, useMemo, useState } from 'react';
import { Avatar } from '@/components/Avatar';
import { FeedCard } from '@/components/HomeFeed';
import type { Pin } from '@/components/ResultsMap';
import { km, useGeo } from '@/lib/geo';
import { askSearch, openAt } from '@/lib/askSearch';
import { Zuri } from '@/components/Zuri';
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
  const [city, setCity] = useState(params.get('ville') ?? '');
  const [maxPrice, setMaxPrice] = useState<number | null>(Number(params.get('prix')) || null);
  const [when, setWhen] = useState(params.get('quand') ?? '');
  // Message de l'assistant de recherche (IA du site) au-dessus des résultats.
  const [ask, setAsk] = useState(params.get('ask') ?? '');
  const [answer, setAnswer] = useState<string | null>(null);
  const [advice, setAdvice] = useState<string | null>(null);
  const [thinking, setThinking] = useState(false);
  const runAsk = async (text: string) => {
    const t = text.trim();
    if (t.length < 2) return;
    setThinking(true);
    const r = await askSearch(t);
    setThinking(false);
    if (!r) return setAnswer('La recherche intelligente est momentanément indisponible : voici les résultats par mots-clés.');
    setQ(r.filters.q);
    setUni(r.filters.univers ?? '');
    setCity(r.filters.ville ?? '');
    setMaxPrice(r.filters.prix);
    setWhen(r.filters.quand ?? '');
    if (r.filters.type === 'coach') setType('coach');
    setAnswer(r.message);
    setAdvice(r.advice ?? null);
  };
  const [feed, setFeed] = useState<FeedItem[] | null>(null);
  const [biz, setBiz] = useState<Business[]>([]);
  const [mapOpen, setMapOpen] = useState(false);
  // Le menu du haut (Bons plans, Entreprises, Coachs) change l'adresse : la page suit le filtre choisi.
  useEffect(() => {
    setType((params.get('type') as Type) || 'all');
    setUni(params.get('activite') ?? '');
    setQ(params.get('q') ?? '');
    setCity(params.get('ville') ?? '');
    setWhen(params.get('quand') ?? '');
    const a = params.get('ask') ?? '';
    setAsk(a);
    if (a) runAsk(a);
    else setAnswer(null);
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
  // Un mot de la demande suffit (« coach sportif » trouve « Coach Kevin Fit »).
  const words = needle.split(' ').filter((w) => w.length > 2);
  const hit = (hay: string) => words.length === 0 || words.some((w) => hay.includes(w));
  const bySlug = useMemo(() => new Map(biz.map((b) => [b.slug, b])), [biz]);
  const okCity = (c?: string | null, list?: string[]) => !city || [c, ...(list ?? [])].some((x) => x && norm(x) === norm(city));
  const okWhen = (slug: string) => !when || openAt((bySlug.get(slug) as { hours?: Record<string, { open: string; close: string } | null> } | undefined)?.hours, when);
  // Rien ne correspond ? On assouplit pas à pas (moment, puis prix, puis ville, puis mots) et on le dit.
  type Lv = { when: boolean; price: boolean; city: boolean; words: boolean };
  const LEVELS: [Lv, string | null][] = [
    [{ when: true, price: true, city: true, words: true }, null],
    [{ when: false, price: true, city: true, words: true }, 'Personne ne correspond à ce moment-là : voici les pros les plus proches de votre demande, à d’autres horaires.'],
    [{ when: false, price: false, city: true, words: true }, 'Rien dans ce budget : voici les pros les plus proches de votre demande, à d’autres prix.'],
    [{ when: false, price: false, city: false, words: true }, 'Rien dans cette ville pour l’instant : voici les pros qui proposent ce service ailleurs.'],
    [{ when: false, price: false, city: false, words: false }, 'Aucun pro ne propose exactement ce service pour l’instant : voici ceux du même univers.'],
  ];
  const filterAt = (lv: Lv) => {
    const it = (feed ?? []).filter((i) => (!uni || i.business.univers === uni) && (!lv.city || okCity(i.business.city)) && (!lv.price || !maxPrice || (i.price ?? Infinity) <= maxPrice) && (!lv.when || okWhen(i.business.slug))
      && (!lv.words || hit(norm(`${i.title} ${i.text ?? ''} ${i.business.name} ${i.business.sector_label} ${i.business.city ?? ''}`))));
    const co = biz.filter((b) => (!uni || b.univers === uni) && (!lv.city || okCity(null, b.cities)) && (!lv.price || !maxPrice || (b.price_from ?? Infinity) <= maxPrice) && (!lv.when || okWhen(b.slug))
      && (!lv.words || hit(norm(`${b.name} ${b.description} ${b.sector_label} ${b.cities.join(' ')} ${(b as { keywords?: string }).keywords ?? ''}`))))
      .sort((x, y) => (geo.pos ? dist(x.point) - dist(y.point) : 0));
    return { it, co };
  };
  const { items, companies, relaxed } = useMemo(() => {
    for (const [lv, note] of LEVELS) {
      const r = filterAt(lv);
      if (r.it.length + r.co.length > 0 || !answer) return { items: r.it, companies: r.co, relaxed: note };
    }
    return { items: [], companies: [], relaxed: null };
  }, [feed, biz, needle, uni, city, maxPrice, when, bySlug, geo.pos, answer]);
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
      <form onSubmit={(e) => { e.preventDefault(); runAsk(ask); }} className="flex items-center gap-2 rounded-2xl bg-white p-1.5 shadow-card ring-1 ring-line focus-within:ring-2 focus-within:ring-green/40">
        <span className="pl-2 text-xl" aria-hidden>✨</span>
        <input id="ask-input" value={ask} onChange={(e) => setAsk(e.target.value)} placeholder="Demandez à Zuri : un coach à domicile le soir à Louis…" className="min-w-0 flex-1 bg-transparent py-2 text-[15px] outline-none" aria-label="Que cherchez-vous ?" autoFocus={!!params.get('focus')} />
        <button type="submit" disabled={thinking} className="shrink-0 rounded-xl bg-navy px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{thinking ? '…' : 'Chercher'}</button>
      </form>
      {answer && (
        <div className="mt-3 flex items-start gap-3 rounded-2xl bg-blue-soft p-3 text-sm text-ink">
          <Zuri className="h-10 w-10 shrink-0" />
          <p className="min-w-0 flex-1 pt-1"><b className="block text-[13px] text-blue-text">Zuri</b>{advice && <span className="mb-1.5 block rounded-xl bg-white/70 p-2"><b className="text-green-text">💡 Conseil · </b>{advice}</span>}{answer}{relaxed && <span className="mt-1 block font-semibold text-blue-text">{relaxed}</span>}</p>
          <button type="button" onClick={() => { setAnswer(null); setAsk(''); setQ(''); setUni(''); setCity(''); setMaxPrice(null); setWhen(''); setType('all'); }} className="shrink-0 text-xs font-semibold text-blue-text underline">Effacer</button>
        </div>
      )}
      {!answer && q && <p className="mt-2 text-xs text-muted">Mots recherchés : « {q} »</p>}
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
