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
  const cls = 'block w-60 shrink-0 snap-start overflow-hidden rounded-2xl border border-line bg-white text-left shadow-card transition hover:border-green sm:w-64';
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
      <div className="mt-3 flex snap-x gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none]">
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
  return <DealsRow deals={deals} title="Bons plans du jour" sub="Des offres limitées près de chez vous, à saisir vite." />;
}

/* Onglet Bons plans : toutes les offres du jour en grille. */
export function AllDeals() {
  const [deals, setDeals] = useState<Deal[] | null>(null);
  useEffect(() => {
    listDeals({}).then(setDeals).catch(() => setDeals([]));
  }, []);
  return (
    <section className="mx-auto max-w-page px-4 py-6 sm:py-10">
      <h1 className="font-display text-2xl font-bold sm:text-3xl">🔥 Bons plans du jour</h1>
      <p className="mt-1 text-sm text-muted">Des offres limitées près de chez vous. Touchez une offre pour la voir et réserver.</p>
      {deals && deals.length === 0 && <p className="mt-6 rounded-2xl border border-dashed border-line p-8 text-center text-muted">Pas de bon plan en cours pour le moment. Revenez demain !</p>}
      <div className="mt-5 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 [&>*]:w-full">
        {deals?.map((d) => (
          <DealCard key={d.id} d={d} />
        ))}
      </div>
    </section>
  );
}
