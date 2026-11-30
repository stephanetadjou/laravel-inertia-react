'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

/* Bouton flottant « Que cherchez-vous ? » (mégaphone) : le particulier publie son besoin, les pros proches répondent. Pages principales. */

// Pas sur la fiche entreprise : elle a sa propre barre d’action en bas.
const PAGES = /^\/($|explorer|tout|messages|mes-rdv|profil|bons-plans|evenements|annonces)/;

/** Bonhomme en pleine forme (bras levés, jambe pliée) : prendre soin de soi. */
export function Megaphone({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 64 64" className={className}>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="32" cy="12" r="6" fill="#E8590C" />
        <path d="M32 20v18" stroke="#2B1A3D" strokeWidth="5" />
        <path d="M32 24 20 12M32 24l12-12" stroke="#2B1A3D" strokeWidth="4.5" />
        <path d="M32 38 22 52M32 38l8 7-3 9" stroke="#2B1A3D" strokeWidth="4.5" />
        <path d="M14 8l-3-3M50 8l3-3M10 18H6M54 18h4" stroke="#FFD43B" strokeWidth="3" />
      </g>
    </svg>
  );
}

export function AnnonceFab() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  if (!PAGES.test(path)) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Que cherchez-vous ? Publier une demande"
        className="fixed bottom-20 right-4 z-40 flex flex-col items-center md:bottom-6 md:right-6"
      >
        <span className="grid h-14 w-14 place-items-center rounded-full border-[3px] border-green bg-white shadow-float">
          <Megaphone />
        </span>
        <span className="-mt-2 rounded-full border-2 border-white bg-green px-2 py-0.5 text-[10px] font-bold text-white">Que cherchez-vous ?</span>
      </button>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end bg-navy/50 md:items-center md:justify-center" onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
          <div className="w-full rounded-t-3xl bg-white p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] md:max-w-md md:rounded-3xl md:pb-5">
            <div className="mx-auto mb-4 h-1.5 w-11 rounded-full bg-line" />
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-green-soft">
                <Megaphone className="h-8 w-8" />
              </span>
              <div>
                <h2 className="font-display text-lg font-bold">Que cherchez-vous ?</h2>
                <p className="text-sm text-muted">Décrivez votre besoin : les pros proches vous répondent</p>
              </div>
            </div>
            <Link href="/annonce/" onClick={() => setOpen(false)} className="mt-4 flex items-center gap-3 rounded-2xl border border-line p-3">
              <span className="text-2xl">🙋</span>
              <span className="flex-1">
                <b className="block">Je suis un particulier</b>
                <span className="text-sm text-muted">Je cherche : coiffeuse, coach, masseuse, photographe…</span>
              </span>
              ›
            </Link>
            <Link href="/ajouter/" onClick={() => setOpen(false)} className="mt-2 flex items-center gap-3 rounded-2xl border border-line p-3">
              <span className="text-2xl">🏪</span>
              <span className="flex-1">
                <b className="block">Je suis une entreprise</b>
                <span className="text-sm text-muted">Ma vitrine, un bon plan, une offre</span>
              </span>
              ›
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
