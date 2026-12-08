'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { tipHit } from '@/lib/tips';

/** Compte une lecture du conseil (une fois par chargement). */
export function TipHit({ slug }: { slug: string }) {
  useEffect(() => tipHit(slug), [slug]);

  return null;
}

/** Bouton vers la vitrine d'un pro, compté comme un contact venu du conseil. */
export function TipProLink({ tip, pro, label }: { tip: string; pro: string; label: string }) {
  return (
    <Link href={`/entreprise/?s=${encodeURIComponent(pro)}`} prefetch={false} onClick={() => tipHit(tip, 'click')} className="rounded-xl bg-green px-3 py-2 text-sm font-semibold text-white">
      {label}
    </Link>
  );
}
