'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { type Deal, formatPrice, listDeals, sectorCover } from '@/lib/api';

/* Bons plans du jour : rangée de cartes qui défile au doigt (accueil et fiche entreprise). */

const daysLeft = (end: string) => {
  const d = Math.round((new Date(`${end}T23:59:59`).getTime() - Date.now()) / 86400000);
  return d <= 0 ? 'Dernier jour' : d === 1 ? 'Encore 1 jour' : `Encore ${d} jours`;
};

const percent = (d: Deal) => (d.price !== null && d.old_price ? Math.round((1 - d.price / d.old_price) * 100) : null);

export function DealCard({ d, onClick }: { d: Deal; onClick?: () => void }) {
  const body = (
    <>
      <div className="relative h-28 overflow-hidden bg-navy">
        <img src={d.image_url ?? sectorCover(d.business?.sector ?? 'pro')} alt="" loading="lazy" className={`h-full w-full object-cover ${d.image_url ? '' : 'opacity-50'}`} />
        {percent(d) ? <span className="absolute left-2 top-2 rounded-full bg-green px-2.5 py-1 text-xs font-bold text-white">-{percent(d)} %</span> : null}
        <span className="absolute bottom-2 right-2 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-semibold text-ink">⏳ {daysLeft(d.ends_on)}</span>
      </div>
      <div className="p-3">
        {d.business && <p className="truncate text-xs font-semibold text-green-text">{d.business.name}{d.business.city ? ` · ${d.business.city}` : ''}</p>}
        <p className="mt-0.5 line-clamp-2 font-display text-sm font-bold leading-snug">{d.title}</p>
        <p className="mt-1 text-sm">
          {formatPrice(d.price) && <b>{formatPrice(d.price)}</b>}
          {d.old_price ? <s className="ml-2 text-xs text-muted">{formatPrice(d.old_price)}</s> : null}
        </p>
        {d.description && <p className="mt-1 line-clamp-1 text-xs text-muted">{d.description}</p>}
        <span className="mt-2 inline-block text-xs font-semibold text-green-text">Voir l’offre →</span>
      </div>
    </>
  );
  const cls = 'block w-60 shrink-0 snap-start overflow-hidden rounded-2xl border border-line bg-white text-left shadow-card transition hover:border-green sm:w-64 md:w-auto';
  if (d.business) return <Link href={`/entreprise/?s=${encodeURIComponent(d.business.slug)}&offre=${d.id}`} className={cls}>{body}</Link>;
  return <button type="button" onClick={onClick} className={cls}>{body}</button>;
}

export function DealsRow({ deals, title, sub, onSelect }: { deals: Deal[]; title: string; sub?: string; onSelect?: (d: Deal) => void }) {
  if (deals.length === 0) return null;
  return (
    <section className="mx-auto max-w-page py-4 sm:py-6">
      <div className="flex items-end justify-between gap-3 px-4">
        <div>
          <h2 className="font-display text-lg font-bold sm:text-2xl">🔥 {title}</h2>
          {sub && <p className="text-xs text-muted sm:text-sm">{sub}</p>}
        </div>
        <span className="shrink-0 text-xs text-muted">{deals.length} offre{deals.length > 1 ? 's' : ''}</span>
      </div>
      <div className="mt-3 flex snap-x gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] md:grid md:grid-cols-3 md:overflow-visible lg:grid-cols-4">
        {deals.map((d) => (
          <DealCard key={d.id} d={d} onClick={onSelect ? () => onSelect(d) : undefined} />
        ))}
      </div>
    </section>
  );
}

/* Accueil : bons plans du jour selon les filtres pays / ville / activité. */
export function HomeDeals({ country, city, sector }: { country?: string; city?: string; sector?: string }) {
  const [deals, setDeals] = useState<Deal[]>([]);
  useEffect(() => {
    listDeals({ country, city, sector }).then(setDeals).catch(() => setDeals([]));
  }, [country, city, sector]);
  return <DealsRow deals={deals} title="Bons plans du jour" sub="Les réductions à profiter aujourd’hui, avant qu’elles partent." />;
}

/* Onglet Bons plans : toutes les offres du jour, filtrables par activité et ville, triables. */
export function AllDeals() {
  const [deals, setDeals] = useState<Deal[] | null>(null);
  const [sector, setSector] = useState(() => (typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('univers') ?? '' : ''));
  const [city, setCity] = useState('');
  const [sort, setSort] = useState<'fin' | 'remise' | 'prix'>('fin');
  useEffect(() => {
    listDeals({}).then(setDeals).catch(() => setDeals([]));
  }, []);

  const all = deals ?? [];
  const sectors = [...new Map(all.map((d) => [d.business?.univers ?? d.business?.sector ?? '', d.business?.sector_label ?? d.business?.sector ?? ''])).entries()].filter(([k]) => k);
  const cities = [...new Set(all.map((d) => d.business?.city).filter(Boolean))] as string[];
  const list = all
    .filter((d) => (!sector || (d.business?.univers ?? d.business?.sector) === sector) && (!city || d.business?.city === city))
    .sort((a, b) => (sort === 'remise' ? (percent(b) ?? 0) - (percent(a) ?? 0) : sort === 'prix' ? (a.price ?? Infinity) - (b.price ?? Infinity) : a.ends_on.localeCompare(b.ends_on)));

  const chip = (active: boolean) => `shrink-0 rounded-full border px-3 py-1.5 text-sm ${active ? 'border-navy bg-navy text-white' : 'border-line bg-white text-ink'}`;

  return (
    <section className="mx-auto max-w-page px-4 py-6 sm:py-10">
      <h1 className="font-display text-2xl font-bold sm:text-3xl">🔥 Bons plans du jour</h1>
      <p className="mt-1 text-sm text-muted">Les réductions à profiter aujourd’hui près de chez vous. Touchez une offre pour la voir et réserver.</p>

      {all.length > 0 && (
        <div className="sticky top-16 z-10 -mx-4 mt-4 space-y-2 bg-white/95 px-4 py-2 backdrop-blur">
          <div className="flex gap-2 overflow-x-auto [scrollbar-width:none]">
            <button type="button" className={chip(!sector)} onClick={() => setSector('')}>Toutes les activités</button>
            {sectors.map(([k, label]) => (
              <button key={k} type="button" className={chip(sector === k)} onClick={() => setSector(sector === k ? '' : k)}>
                {label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 overflow-x-auto [scrollbar-width:none]">
            {cities.map((c) => (
              <button key={c} type="button" className={`${chip(city === c)} text-xs`} onClick={() => setCity(city === c ? '' : c)}>
                📍 {c}
              </button>
            ))}
            <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} aria-label="Trier" className="ml-auto shrink-0 rounded-full border border-line bg-white px-3 py-1.5 text-xs">
              <option value="fin">Se termine bientôt</option>
              <option value="remise">Plus grosse remise</option>
              <option value="prix">Prix le plus bas</option>
            </select>
          </div>
        </div>
      )}

      <p className="mt-3 text-sm font-semibold">{deals ? `${list.length} offre${list.length > 1 ? 's' : ''}` : ''}</p>
      {deals && list.length === 0 && <p className="mt-4 rounded-2xl border border-dashed border-line p-8 text-center text-muted">Pas de bon plan pour ces filtres. Essayez une autre activité ou une autre ville.</p>}
      <div className="mt-3 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 [&>*]:w-full">
        {list.map((d) => (
          <DealCard key={d.id} d={d} />
        ))}
      </div>
    </section>
  );
}
