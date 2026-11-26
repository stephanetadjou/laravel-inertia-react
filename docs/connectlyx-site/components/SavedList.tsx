'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Avatar } from '@/components/Directory';
import { type SavedBusiness, chats, favorites, toggleFavorite } from '@/lib/local';

/* Mes favoris et Mes RDV : listes gardées sur le téléphone, sans compte. */

export function SavedList({ kind }: { kind: 'favoris' | 'rdv' }) {
  const [list, setList] = useState<SavedBusiness[] | null>(null);
  useEffect(() => {
    const load = () => setList(kind === 'favoris' ? favorites() : chats());
    load();
    window.addEventListener('cx-local', load);
    return () => window.removeEventListener('cx-local', load);
  }, [kind]);

  const title = kind === 'favoris' ? 'Mes favoris' : 'Mes RDV et demandes';
  const empty =
    kind === 'favoris'
      ? 'Touchez le ♡ sur la fiche d’une entreprise pour la retrouver ici.'
      : 'Vos réservations et vos demandes WhatsApp faites depuis ConnectlyX apparaîtront ici.';

  return (
    <section className="mx-auto max-w-3xl px-4 py-6 sm:py-10">
      <h1 className="font-display text-2xl font-bold sm:text-3xl">{title}</h1>
      <p className="mt-1 text-sm text-muted">Gardés sur ce téléphone uniquement.</p>
      {list && list.length === 0 && (
        <div className="mt-6 rounded-2xl border border-dashed border-line p-8 text-center text-muted">
          {empty}
          <Link href="/" className="cx-btn mt-4 flex w-fit mx-auto">
            Trouver une entreprise
          </Link>
        </div>
      )}
      <ul className="mt-5 space-y-3">
        {list?.map((b) => (
          <li key={b.slug} className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3 shadow-card">
            <Avatar name={b.name} url={b.logo_url} size="h-12 w-12 text-sm" />
            <Link href={`/entreprise/?s=${encodeURIComponent(b.slug)}`} className="min-w-0 flex-1">
              <b className="block truncate font-display">{b.name}</b>
              <span className="block truncate text-xs text-muted">
                {b.sector_label}
                {b.city ? ` · ${b.city}` : ''}
                {b.at ? ` · ${b.kind === 'rdv' ? 'réservé' : 'contacté'} le ${new Date(b.at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}` : ''}
              </span>
            </Link>
            {kind === 'rdv' && b.url ? (
              <a href={b.url} target={b.kind === 'whatsapp' ? '_blank' : undefined} rel="noreferrer" className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold text-white ${b.kind === 'whatsapp' ? 'bg-[#25D366]' : 'bg-green'}`}>
                {b.kind === 'whatsapp' ? 'WhatsApp' : 'Mon RDV'}
              </a>
            ) : (
              <button type="button" aria-label="Retirer de mes favoris" onClick={() => toggleFavorite(b)} className="shrink-0 text-xl text-green">
                ♥
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
