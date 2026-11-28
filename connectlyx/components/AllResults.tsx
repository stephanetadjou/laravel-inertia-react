'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { Avatar } from '@/components/Avatar';
import { FeedCard } from '@/components/HomeFeed';
import { type Business, type FeedItem, getFeed, listBusinesses, norm } from '@/lib/api';

/*
 * « Voir tout » (maquette) : recherche unifiée sur les annonces, bons plans,
 * offres, événements et entreprises, filtre par type avec compteurs.
 * Deux appels en parallèle, filtrage instantané dans le navigateur.
 */

type Type = 'all' | 'sponsored' | 'deal' | 'offer' | 'business' | 'request' | 'event';
const TYPES: { key: Type; label: string }[] = [
  { key: 'all', label: 'Tout' },
  { key: 'sponsored', label: '⭐ Sponsorisés' },
  { key: 'deal', label: '🔥 Bons plans' },
  { key: 'offer', label: '🏷️ Offres' },
  { key: 'business', label: '🏪 Entreprises' },
  { key: 'request', label: '📣 Annonces' },
  { key: 'event', label: '🎉 Événements' },
];

export function AllResults() {
  const params = useSearchParams();
  const [q, setQ] = useState(params.get('q') ?? '');
  const [type, setType] = useState<Type>((params.get('type') as Type) || 'all');
  const [feed, setFeed] = useState<FeedItem[] | null>(null);
  const [biz, setBiz] = useState<Business[]>([]);

  useEffect(() => {
    Promise.all([getFeed({ country: 'GA' }), listBusinesses({ country: 'GA' })])
      .then(([f, b]) => {
        setFeed(f.items);
        setBiz(b.businesses);
      })
      .catch(() => setFeed([]));
  }, []);

  const needle = norm(q.trim());
  const items = useMemo(() => (feed ?? []).filter((i) => !needle || norm(`${i.title} ${i.text ?? ''} ${i.business.name} ${i.business.sector_label} ${i.business.city ?? ''}`).includes(needle)), [feed, needle]);
  const companies = useMemo(() => biz.filter((b) => !needle || norm(`${b.name} ${b.description} ${b.sector_label} ${b.cities.join(' ')}`).includes(needle)), [biz, needle]);
  const count = (t: Type) => (t === 'all' ? items.length + companies.length : t === 'business' ? companies.length : items.filter((i) => i.kind === t).length);
  const shown = type === 'all' ? items : type === 'business' ? [] : items.filter((i) => i.kind === type);

  return (
    <div className="mx-auto max-w-page px-4 py-4 md:py-8">
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Coiffure, traiteur, prof, chambre…" className="cx-input" aria-label="Rechercher" autoFocus={!params.get('type')} />
      <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        {TYPES.map((t) => (
          <button key={t.key} type="button" className="cx-chip shrink-0" aria-pressed={type === t.key} onClick={() => setType(t.key)}>
            {t.label} <span className="text-xs opacity-70">{feed ? count(t.key) : ''}</span>
          </button>
        ))}
      </div>
      <p className="mb-3 mt-3 text-xs text-muted md:text-sm">Triés par mise en avant : sponsorisés et bons plans, puis offres, événements et entreprises.</p>

      {feed === null ? (
        <div className="grid gap-4 md:grid-cols-3">{[0, 1, 2].map((n) => <div key={n} className="h-72 animate-pulse rounded-2xl bg-soft" />)}</div>
      ) : (
        <>
          {shown.length > 0 && (
            <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-4">
              {shown.map((i) => <FeedCard key={i.id} i={i} />)}
            </div>
          )}
          {(type === 'all' || type === 'business') && companies.length > 0 && (
            <>
              <h2 className="mb-3 mt-6 font-display text-lg font-bold">Entreprises</h2>
              <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                {companies.slice(0, 30).map((b) => (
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
              <Link href="/annonce/" className="mt-2 inline-block font-semibold text-green-text">Publier une demande →</Link>
            </div>
          )}
        </>
      )}
    </div>
  );
}
