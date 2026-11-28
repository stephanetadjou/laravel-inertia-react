'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Avatar } from '@/components/Avatar';
import { type FeedItem, dealHit, formatPrice, isSaved, toggleSaved } from '@/lib/api';

/*
 * Bons plans en plein écran, à faire défiler comme sur Tinder : glisser à
 * gauche = suivant, à droite = précédent (ou boutons, ou flèches du clavier).
 * « Voir l'offre » ouvre l'entreprise ; rien n'est chargé en plus.
 */

const GRADIENT: Record<string, string> = { sponsored: 'from-[#9775FA] to-[#5B3A86]', deal: 'from-[#FF922B] to-[#E8590C]' };

function left(date: string | null): string | null {
  if (!date) return null;
  const d = Math.ceil((new Date(date).getTime() - Date.now()) / 86_400_000);
  return d <= 0 ? 'Se termine aujourd’hui' : `Encore ${d} jour${d > 1 ? 's' : ''}`;
}

export function DealSwiper({ deals, start, onClose }: { deals: FeedItem[]; start: number; onClose: () => void }) {
  const [i, setI] = useState(start);
  const [saved, setSaved] = useState(false);
  const [dx, setDx] = useState(0);
  const from = useRef<number | null>(null);
  const d = deals[i];

  // Bon plan affiché : une vue comptée, état « gardé » à jour.
  useEffect(() => {
    if (!deals[i]) return;
    dealHit(deals[i].id, 'view');
    setSaved(isSaved(deals[i].id));
  }, [i, deals]);

  const go = (step: number) => {
    if (step > 0 && deals[i]) dealHit(deals[i].id, 'skip');
    const next = i + step;
    if (next < 0) return setDx(0);
    if (next >= deals.length) return onClose();
    setDx(0);
    setI(next);
  };

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', key);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', key);
      document.body.style.overflow = '';
    };
  });

  if (!d) return null;
  const pct = d.price !== null && d.old_price ? Math.round((1 - d.price / d.old_price) * 100) : null;

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-navy/95 px-4 pb-6 pt-4 text-white" role="dialog" aria-modal="true" aria-label="Bons plans">
      <div className="mx-auto flex w-full max-w-md items-center gap-1">
        {deals.map((x, n) => (
          <span key={x.id} className={`h-1 flex-1 rounded-full ${n <= i ? 'bg-white' : 'bg-white/30'}`} />
        ))}
      </div>
      <div className="mx-auto mt-3 flex w-full max-w-md items-center justify-between">
        <span className="text-sm text-white/80">{i + 1} / {deals.length} · glissez pour voir le suivant</span>
        <button type="button" onClick={onClose} aria-label="Fermer" className="text-2xl">✕</button>
      </div>

      <div className="relative mx-auto mt-3 w-full max-w-md flex-1">
        {/* Carte suivante, en dessous */}
        {deals[i + 1] && <div className={`absolute inset-0 scale-95 rounded-3xl bg-gradient-to-br opacity-60 ${GRADIENT[deals[i + 1].kind] ?? GRADIENT.deal}`} />}
        <div
          className={`absolute inset-0 flex touch-pan-y select-none flex-col overflow-hidden rounded-3xl bg-gradient-to-br shadow-float ${GRADIENT[d.kind] ?? GRADIENT.deal}`}
          style={{ transform: `translateX(${dx}px) rotate(${dx / 25}deg)`, transition: from.current === null ? 'transform .25s' : 'none' }}
          onPointerDown={(e) => {
            from.current = e.clientX;
            (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
          }}
          onPointerMove={(e) => from.current !== null && setDx(e.clientX - from.current)}
          onPointerUp={() => {
            const moved = dx;
            from.current = null;
            if (moved < -80) go(1);
            else if (moved > 80) go(-1);
            else setDx(0);
          }}
          onPointerCancel={() => {
            from.current = null;
            setDx(0);
          }}
        >
          {d.image_url && <img src={d.image_url} alt="" draggable={false} className="absolute inset-0 h-full w-full object-cover opacity-40" />}
          {dx < -40 && <span className="absolute right-5 top-5 rotate-12 rounded-xl border-4 border-white px-3 py-1 font-display text-xl font-bold">SUIVANT</span>}
          {dx > 40 && <span className="absolute left-5 top-5 -rotate-12 rounded-xl border-4 border-white px-3 py-1 font-display text-xl font-bold">RETOUR</span>}
          <div className="relative flex items-center gap-2 p-4">
            <Avatar name={d.business.name} url={d.business.logo_url} size="h-10 w-10 text-sm !rounded-full" />
            <div className="min-w-0">
              <b className="block truncate">{d.business.name}</b>
              <span className="text-xs text-white/80">{[d.business.sector_label, d.business.city].filter(Boolean).join(' · ')}{d.kind === 'sponsored' ? ' · Sponsorisé' : ''}</span>
            </div>
          </div>
          <div className="relative mt-auto p-5">
            {pct && <span className="inline-block rounded-full bg-sun px-3 py-1 font-display text-lg font-bold text-navy">-{pct} %</span>}
            <h2 className="mt-3 font-display text-3xl font-bold leading-tight">{d.title}</h2>
            {d.text && <p className="mt-2 line-clamp-3 text-white/90">{d.text}</p>}
            <p className="mt-3 text-2xl">
              {formatPrice(d.price) && <b className="font-display">{formatPrice(d.price)}</b>}{' '}
              {d.old_price ? <s className="text-base text-white/70">{formatPrice(d.old_price)}</s> : null}
            </p>
            {left(d.ends_on) && <p className="mt-1 text-sm text-white/80">⏳ {left(d.ends_on)}</p>}
          </div>
        </div>
      </div>

      <div className="mx-auto mt-4 grid w-full max-w-md grid-cols-[52px_52px_1fr_52px] items-center gap-2">
        <button type="button" onClick={() => go(-1)} aria-label="Bon plan précédent" disabled={i === 0} className="grid h-[52px] w-[52px] place-items-center rounded-full bg-white/15 text-2xl disabled:opacity-30">‹</button>
        <button
          type="button"
          aria-label={saved ? 'Retirer des offres gardées' : 'Garder cette offre'}
          aria-pressed={saved}
          onClick={() => {
            const kept = toggleSaved(d);
            setSaved(kept);
            if (kept) dealHit(d.id, 'save');
          }}
          className={`grid h-[52px] w-[52px] place-items-center rounded-full text-2xl ${saved ? 'bg-white text-red-500' : 'bg-white/15 text-white'}`}
        >
          {saved ? '♥' : '♡'}
        </button>
        <Link href={`/entreprise/?s=${encodeURIComponent(d.business.slug)}`} prefetch={false} onClick={() => dealHit(d.id, 'open')} className="cx-btn h-[52px] rounded-full text-base">Voir l’offre</Link>
        <button type="button" onClick={() => go(1)} aria-label="Bon plan suivant" className="grid h-[52px] w-[52px] place-items-center rounded-full bg-white/15 text-2xl">›</button>
      </div>
      {saved && <p className="mx-auto mt-2 text-center text-xs text-white/80">Offre gardée : retrouvez-la dans Profil › Bons plans gardés.</p>}
    </div>
  );
}
